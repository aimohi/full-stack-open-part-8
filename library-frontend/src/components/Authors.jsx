import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { ALL_AUTHORS, EDIT_AUTHOR } from '../queries.js'

const Authors = (props) => {
    const { loading, error, data } = useQuery(ALL_AUTHORS)
    const [name, setName] = useState('')
    const [born, setBorn] = useState('')

    const [editAuthor] = useMutation(EDIT_AUTHOR, {
        refetchQueries: [{ query: ALL_AUTHORS }],
        onError: (error) => {
            if (error.graphQLErrors && error.graphQLErrors.length > 0) {
                console.log(error.graphQLErrors[0].message)
            }
        },
    })
  if (!props.show) {
    return null
    }

    if (loading) return <p>Loading...</p>
    if (error) return <p>Error: {error.message}</p>

    const authors = data.allAuthors

    const submit = async (event) => {
        event.preventDefault()
        await editAuthor({
            variables: {
                name,
                setBornTo: parseInt(born),
            },
        })
        setName('')
        setBorn('')
    }

  return (
    <div>
      <h2>authors</h2>
      <table>
        <tbody>
          <tr>
            <th></th>
            <th>born</th>
            <th>books</th>
          </tr>
          {authors.map((a) => (
            <tr key={a.id}>
              <td>{a.name}</td>
              <td>{a.born}</td>
              <td>{a.bookCount}</td>
            </tr>
          ))}
        </tbody>
          </table>

          {props.token && (
              <div>
                  <h3>Set birthyear</h3>
                  <form onSubmit={submit}>
                      <div>
                          <label>
                              name
                              <select name="name" value={name} onChange={({ target }) => setName(target.value)}>
                                  <option value="">Select author</option>
                                  {authors.map((a) => (
                                      <option key={a.id} value={a.name}>
                                          {a.name}
                                      </option>
                                  ))}
                              </select>
                          </label>
                      </div>
                      <div>
                          <label>
                              born
                              <input
                                  type="number"
                                  value={born}
                                  onChange={({ target }) => setBorn(target.value)}
                              />
                          </label>
                      </div>
                      <button type="submit">update author</button>
                  </form>
              </div>
          )}
      </div>
  )
}

export default Authors
