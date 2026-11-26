import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterPlayerTableAddPawnAndDisabledPasswordColumn1795698976221 implements MigrationInterface {
  name = 'AlterPlayerTableAddPawnAndDisabledPasswordColumn1795698976221';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`player\` ADD \`disabledPassword\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`player\` ADD \`pawn\` enum ('CAR', 'SHIP', 'CAT', 'DOG') NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`player\` DROP COLUMN \`pawn\``);
    await queryRunner.query(
      `ALTER TABLE \`player\` DROP COLUMN \`disabledPassword\``,
    );
  }
}
