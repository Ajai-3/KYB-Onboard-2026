#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0fb21cb57a49f9c64bcabc5036c1b1fd235bf6d0551c36c6198eff7fabf67dce/contract';
import endContract from '../../snapshots/0fb21cb57a49f9c64bcabc5036c1b1fd235bf6d0551c36c6198eff7fabf67dce/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/2d27ca257ff0c5fd9e4454c122609657a6c194016cb4d1d0bcd8d447d38b01d7/contract';
import startContract from '../../snapshots/2d27ca257ff0c5fd9e4454c122609657a6c194016cb4d1d0bcd8d447d38b01d7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'OutboxEvent',
        column: col('lockedUntil', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
