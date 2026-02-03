import json
from typing import Any, Optional
import redis.asyncio as redis
from app.core.config import settings

class RedisCache:
    def __init__(self, redis_url: str):
        self.redis = redis.from_url(
            redis_url, 
            decode_responses=True,
            socket_connect_timeout=1,
            socket_timeout=1
        )

    async def get(self, key: str) -> Optional[Any]:
        """Fetch data from cache with zero-copy deserialization where possible."""
        try:
            data = await self.redis.get(key)
            if data:
                return json.loads(data)
        except Exception as e:
            return None
        return None

    async def set(self, key: str, value: Any, expire: int = settings.CACHE_EXPIRE_SECONDS):
        """Store data in cache with TTL."""
        try:
            await self.redis.set(
                key, 
                json.dumps(value), 
                ex=expire
            )
        except Exception:
            pass

    async def delete(self, key: str):
        """Invalidate a specific cache key."""
        try:
            await self.redis.delete(key)
        except Exception:
            pass

    async def flush_all(self):
        """Flush the entire cache - use with caution."""
        try:
            await self.redis.flushall()
        except Exception:
            pass

# Singleton instance
cache = RedisCache(settings.REDIS_URL)
