import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { ADD_BOOK, ALL_BOOKS, ALL_AUTHORS } from '../queries.js'

const NewBook = (props) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState('')
  const [genre, setGenre] = useState('')
    const [genres, setGenres] = useState([])

    const [addBook] = useMutation(ADD_BOOK, {
        refetchQueries: [{ query: ALL_BOOKS }, { query: ALL_AUTHORS }],
        onError: (error) => {
            if (error.graphQLErrors && error.graphQLErrors.length > 0) {
                console.log(error.graphQLErrors[0].message)
            } else {
                console.log(error.message)
            }
        },
    })

  if (!props.show) {
    return null
  }

  const submit = async (event) => {
    event.preventDefault()

      console.log('add book...')
      await addBook({
          variables: {
              title,
              author,
              published: parseInt(published),
              genres,
          },
      })

    setTitle('')
    setPublished('')
    setAuthor('')
    setGenres([])
      setGenre('')
      if (props.setPage) {
          props.setPage('books')
      }
  }

  const addGenre = () => {
    setGenres(genres.concat(genre))
    setGenre('')
  }

  return (
    <div>
      <form onSubmit={submit}>
              <div>
        <label>
          title
          <input
            value={title}
            onChange={({ target }) => setTitle(target.value)}
                      />
                  </label>
        </div>
              <div>
                  <label>
          author
          <input
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
                      />
                  </label>
        </div>
              <div>
                  <label>
          published
          <input
            type="number"
            value={published}
            onChange={({ target }) => setPublished(target.value)}
                      />
                  </label>
        </div>
              <div>
                  <label>
                      genre
          <input
            value={genre}
            onChange={({ target }) => setGenre(target.value)}
                      />
                  </label>
          <button onClick={addGenre} type="button">
            add genre
          </button>
        </div>
        <div>genres: {genres.join(' ')}</div>
        <button type="submit">create book</button>
      </form>
    </div>
  )
}

export default NewBook
