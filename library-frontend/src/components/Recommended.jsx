import { useQuery } from '@apollo/client/react';
import { ALL_BOOKS, ME } from '../queries.js';

const Recommended = ({ show }) => {
    const {
        loading: meLoading,
        error: meError,
        data: meData,
    } = useQuery(ME, {
        skip: !show,
    });

    const {
        loading: booksLoading,
        error: booksError,
        data: booksData,
    } = useQuery(ALL_BOOKS, {
        skip: !show,
    });

    if (!show) {
        return null;
    }

    if (meLoading || booksLoading) return <p>Loading...</p>;
    if (meError) return <p>Error: {meError.message}</p>;
    if (booksError) return <p>Error: {booksError.message}</p>;

    const favoriteGenre = meData?.me?.favoriteGenre;
    const books = booksData?.allBooks || [];

    const recommendedBooks = favoriteGenre ? books.filter((book) => book.genres.includes(favoriteGenre)) : [];

    return (
        <div>
            <h2>recommendations</h2>
            {favoriteGenre && (
                <p>
                    books in your favorite genre <strong>{favoriteGenre}</strong>
                </p>
            )}
            <table>
                <tbody>
                    <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>Published</th>
                    </tr>
                    {recommendedBooks.map((book) => (
                        <tr key={book.id}>
                            <td>{book.title}</td>
                            <td>{book.author.name}</td>
                            <td>{book.published}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Recommended;