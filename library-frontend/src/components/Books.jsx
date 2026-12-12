import { useEffect, useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { ALL_BOOKS } from '../queries.js' 

const Books = (props) => {
    const [genreFilter, setGenreFilter] = useState(null)
    const [allGenres, setAllGenres] = useState([])

    const { loading, error, data } = useQuery(ALL_BOOKS, {
        variables: { genre: genreFilter },
        fetchPolicy: 'network-only',
        skip: !props.show,
    })

  if (!props.show) {
    return null
    }

    if (loading) return <p>Loading...</p>
    if (error) return <p>Error: {error.message}</p>

    const books = data?.allBooks || []

    if (!genreFilter && data?.allBooks) {
        const genres = Array.from(new Set(data.allBooks.flatMap((book) => book.genres)))
        const isDifferent = genres.length !== allGenres.length || genres.some((g, idx) => g !== allGenres[idx])

        if (genres.length > 0 && isDifferent) {
            setAllGenres(genres)
        }
    }


  return (
    <div>
          <h2>books</h2>
          {genreFilter && (
              <p>
                  in genre <strong>{genreFilter}</strong>
              </p>
          )}

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {books.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
          </table>

          <div>
              {allGenres.map((genre) => (
                  <button key={genre} onClick={() => setGenreFilter(genre)}>
                      {genre}
                  </button>
              ))}
              <button onClick={() => setGenreFilter(null)}>all genres</button>
              </div>
    </div>
  )
}

export default Books
