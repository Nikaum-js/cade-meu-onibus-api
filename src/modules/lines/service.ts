import { SPTransClient } from '../../shared/http/sptrans-client';
import { Cache } from '../../shared/utils/cache';
import { Transformers } from '../../shared/utils/transformers';
import type { Line, BusPositionsResponse } from './schemas';

export class LinesService {
  private readonly sptransClient: SPTransClient;
  private readonly cache: Cache;
  private readonly CACHE_TTL_LINES: number;
  private readonly CACHE_TTL_BUSES: number;

  constructor(sptransToken: string) {
    this.sptransClient = new SPTransClient(sptransToken);
    this.cache = Cache.getInstance();
    this.CACHE_TTL_LINES = this.parseEnvNumber('CACHE_TTL_LINES', 600);
    this.CACHE_TTL_BUSES = this.parseEnvNumber('CACHE_TTL_BUSES', 30);
  }

  private parseEnvNumber(envVar: string, defaultValue: number): number {
    const value = process.env[envVar];
    const parsed = value ? parseInt(value, 10) : defaultValue;
    return isNaN(parsed) ? defaultValue : parsed;
  }

  private createCacheKey(prefix: string, identifier: string | number): string {
    return `${prefix}:${identifier}`.toLowerCase();
  }

  async searchLines(query: string): Promise<{ lines: Line[]; cached: boolean }> {
    const cacheKey = this.createCacheKey('lines:search', query);
    const cached = this.cache.get<Line[]>(cacheKey);

    if (cached) {
      return { lines: cached, cached: true };
    }

    const sptransLines = await this.sptransClient.searchLines(query);
    const transformedLines = sptransLines.map(line => Transformers.transformLine(line));

    this.cache.set(cacheKey, transformedLines, this.CACHE_TTL_LINES);

    return { lines: transformedLines, cached: false };
  }

  async getBusPositions(lineId: number): Promise<{ positions: BusPositionsResponse; cached: boolean }> {
    const cacheKey = this.createCacheKey('buses:positions', lineId);
    const cached = this.cache.get<BusPositionsResponse>(cacheKey);

    if (cached) {
      return { positions: cached, cached: true };
    }

    const sptransPositions = await this.sptransClient.getBusPositions(lineId);
    const transformedPositions = Transformers.transformBusPositions(lineId, sptransPositions);

    this.cache.set(cacheKey, transformedPositions, this.CACHE_TTL_BUSES);

    return { positions: transformedPositions, cached: false };
  }

  async getLineDetails(lineId: number): Promise<{ line: Line | null; positions: BusPositionsResponse; cached: boolean }> {
    const { positions, cached: positionsCached } = await this.getBusPositions(lineId);

    const cacheKey = this.createCacheKey('line:details', lineId);
    let line = this.cache.get<Line>(cacheKey);
    let detailsCached = true;

    if (!line) {
      line = null;
      detailsCached = false;
    }

    return {
      line,
      positions,
      cached: positionsCached && detailsCached
    };
  }
}