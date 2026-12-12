const { GraphQLError } = require('graphql');
const jwt = require('jsonwebtoken');
const User = require('./models/user');
const Book = require('./models/book');
const Author = require('./models/author');

const JWT_SECRET = process.env.JWT_SECRET || 'SUPER_SECRET_KEY'
const PASSWORD = "secret"

const resolvers = {
    Query: {
        bookCount: async () => Book.collection.countDocuments(),
        authorCount: async () => Author.collection.countDocuments(),
        allBooks: async (root, args) => {
            let filter = {};
            if (args.author) {
                const author = await Author.findOne({ name: args.author });
                if (author) {
                    filter.author = author._id;
                } else {
                    return [];
                }
            }
            if (args.genre) {
                filter.genres = { $in: [args.genre] };
            }
            return Book.find(filter).populate('author');
        },
        allAuthors: async () => {
            return Author.find({})
        },
        me: (root, args, context) => {
            return context.currentUser;
        },
    },
    Author: {
        bookCount: async (root) => {
            const count = await Book.countDocuments({ author: root._id });
            return count;
        },
        id: (root) => root._id.toString(),
    },
    Book: {
        id: (root) => root._id.toString(),
    },
    User: {
        id: (root) => root._id.toString(),
    },
    Mutation: {
        addBook: async (root, args, context) => {
            if (!context.currentUser) {
                throw new GraphQLError('Not authenticated', {
                    extensions: { code: 'UNAUTHENTICATED' },
                });
            }
            let author
            try {
                author = await Author.findOne({ name: args.author });
                if (!author) {
                    author = new Author({ name: args.author });
                    await author.save();
                }
            } catch (error) {
                throw new GraphQLError('Saving author failed', {
                    extensions: {
                        code: 'BAD_USER_INPUT',
                        invalidArgs: args.author,
                        error,
                    },
                });
            }
            try {
                const book = new Book({ ...args, author: author._id });
                await book.save();
                return book.populate('author');
            } catch (error) {
                throw new GraphQLError('Saving book failed', {
                    extensions: {
                        code: 'BAD_USER_INPUT',
                        invalidArgs: args,
                        error,
                    },
                });
            }
        },
        editAuthor: async (root, args, context) => {
            if (!context.currentUser) {
                throw new GraphQLError('Not authenticated', {
                    extensions: { code: 'UNAUTHENTICATED' },
                });
            }
            const author = await Author.findOne({ name: args.name });
            if (!author) {
                return null;
            }
            author.born = args.setBornTo;
            try {
                await author.save();
                return author;
            } catch (error) {
                throw new GraphQLError('Updating author failed', {
                    extensions: {
                        code: 'BAD_USER_INPUT',
                        invalidArgs: args,
                        error,
                    },
                });
            }

        },
        createUser: async (root, args) => {
            const user = new User({ ...args });
            try {
                await user.save();
                return user;
            } catch (error) {
                throw new GraphQLError('Creating user failed', {
                    extensions: {
                        code: 'BAD_USER_INPUT',
                        invalidArgs: args,
                        error,
                    },
                });
            }
        },
        login: async (root, args) => {
            const user = await User.findOne({ username: args.username });
            if (!user || args.password !== PASSWORD) {
                throw new GraphQLError('Invalid credentials', {
                    extensions: { code: 'BAD_USER_INPUT' },
                });
            }
            const userForToken = {
                username: user.username,
                id: user._id,
            };
            return { value: jwt.sign(userForToken, JWT_SECRET) };
        },
        _resetDatabase: async () => {
            if (process.env.NODE_ENV !== 'test') {
                throw new GraphQLError('_resetDatabase is only available in test mode')
            }
            await Author.deleteMany({})
            await Book.deleteMany({})
            await User.deleteMany({})
            return true
        },
    },
}

module.exports = resolvers;