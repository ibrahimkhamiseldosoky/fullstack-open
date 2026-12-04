const mongoose = require('mongoose')
const config = require('./utils/config')
const logger = require('./utils/logger')
const app = require('./app')

if (config.MONGODB_URI) {
  logger.info('connecting to', config.MONGODB_URI)

  mongoose
    .connect(config.MONGODB_URI, { family: 4 })
    .then(() => {
      logger.info('connected to MongoDB')
    })
    .catch((error) => {
      logger.error('error connecting to MongoDB:', error.message)
    })
} else {
  logger.error('MONGODB_URI is not set')
}

app.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`)
})
