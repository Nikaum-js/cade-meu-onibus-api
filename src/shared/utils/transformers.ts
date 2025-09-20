import type { SPTransLineResponse, SPTransBusResponse, Line, Bus, BusPositionsResponse } from '../../modules/lines/schemas';

export class Transformers {
  static transformDirection(direction: number): 'outbound' | 'inbound' {
    return direction === 1 ? 'outbound' : 'inbound';
  }

  static transformServiceType(serviceType: number): string {
    const specialTypes = [21, 23, 32, 41];
    return specialTypes.includes(serviceType) ? 'special' : 'regular';
  }

  static generateDisplayName(line: SPTransLineResponse): string {
    const direction = line.sl === 1 ? '↔' : '→';
    return `${line.lt}-${line.tl} ${line.tp} ${direction} ${line.ts}`;
  }

  static getBusStatus(lastUpdate: string): 'active' | 'delayed' | 'inactive' {
    const now = new Date();
    const updateTime = new Date(lastUpdate);
    const diffMinutes = (now.getTime() - updateTime.getTime()) / (1000 * 60);

    if (diffMinutes < 5) return 'active';
    if (diffMinutes < 15) return 'delayed';
    return 'inactive';
  }

  static transformLine(sptransLine: SPTransLineResponse): Line {
    return {
      lineId: sptransLine.cl,
      lineNumber: sptransLine.lt,
      serviceType: this.transformServiceType(sptransLine.tl),
      direction: this.transformDirection(sptransLine.sl),
      isCircular: sptransLine.lc,
      fromTerminal: sptransLine.tp,
      toTerminal: sptransLine.ts,
      displayName: this.generateDisplayName(sptransLine)
    };
  }

  static transformBus(sptransBus: SPTransBusResponse['vs'][0]): Bus {
    return {
      vehicleId: sptransBus.p,
      latitude: sptransBus.py,
      longitude: sptransBus.px,
      isAccessible: sptransBus.a,
      lastUpdate: sptransBus.ta,
      status: this.getBusStatus(sptransBus.ta)
    };
  }

  static transformBusPositions(lineId: number, sptransResponse: SPTransBusResponse): BusPositionsResponse {
    const buses = sptransResponse.vs.map(bus => this.transformBus(bus));

    return {
      lineId,
      referenceTime: sptransResponse.hr,
      buses,
      totalBuses: buses.length
    };
  }
}