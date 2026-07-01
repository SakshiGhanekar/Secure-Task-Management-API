// Redis is optional. We will skip it for now to avoid crashes if no redis server is available.
// If Redis were implemented, we would use the `redis` package and export the client here.
const redisClient = null;
module.exports = redisClient;
