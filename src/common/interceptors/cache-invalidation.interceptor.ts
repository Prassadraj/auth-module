import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Inject,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class CacheInvalidationInterceptor implements NestInterceptor {
    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) { }

    async intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Promise<Observable<any>> {
        const request = context.switchToHttp().getRequest();
        const method = request.method;

        // Only invalidate cache for POST, PUT, PATCH, DELETE
        if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            return next.handle();
        }

        return next.handle().pipe(
            tap(async () => {
                // Invalidate cache after mutation
                // Note: In production, implement granular cache key deletion
                // For now, we rely on TTL expiration
                console.log('Cache invalidation triggered for:', request.url);
            }),
        );
    }
}
