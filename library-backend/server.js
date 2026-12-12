const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require("@apollo/server/standalone")
const jwt = require("jsonwebtoken")
const typeDefs = require("./schema")
const resolvers = require("./resolvers")
const User = require("./models/user")

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret"

const startServer = (port) => {
    const server = new ApolloServer({
        typeDefs,
        resolvers,
    })

    startStandaloneServer(server, {
        listen: { port },
        context: async ({ req }) => {
            const auth = req ? req.headers.authorization : null
            if (auth && auth.toLowerCase().startsWith("bearer ")) {
                const token = auth.substring(7)
                try {
                    const decodedToken = jwt.verify(token, JWT_SECRET)
                    const currentUser = await User.findById(decodedToken.id)
                    return { currentUser }
                } catch (error) {
                    console.error("Invalid token:", error.message)
                }
            }
            return {}
        },
    }).then(({ url }) => {
        console.log(`Server ready at ${url}`)
    })
}

    module.exports = startServer