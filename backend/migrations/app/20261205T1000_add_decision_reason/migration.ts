#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5b624403ebe7f8ae16884a59f1d5d8999722f03956917f45f085824c09aab4f8/contract';
import endContract from '../../snapshots/5b624403ebe7f8ae16884a59f1d5d8999722f03956917f45f085824c09aab4f8/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/0fb21cb57a49f9c64bcabc5036c1b1fd235bf6d0551c36c6198eff7fabf67dce/contract';
import startContract from '../../snapshots/0fb21cb57a49f9c64bcabc5036c1b1fd235bf6d0551c36c6198eff7fabf67dce/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.addColumn({
      schema: 'public',
      table: 'ApplicationDecision',
      column: col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
    })];
  }
}

MigrationCLI.run(import.meta.url, M);
