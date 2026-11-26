import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSubwayStation1795032911514 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO subway_station (
        order_number,
        title,
        buy_value,
        subdivision_id,
        created_at,
        updated_at,
        deleted_at
      )
      VALUES
        (3, 'ESTAÇÃO DE METRÔ MARACANÃ', 200, 9, NOW(), NOW(), NULL),
        (11, 'ESTAÇÃO DE METRÔ CARIOCA', 200, 9, NOW(), NOW(), NULL),
        (18, 'ESTAÇÃO DE METRÔ CONSOLAÇÃO', 200, 9, NOW(), NOW(), NULL),
        (26, 'ESTAÇÃO DE METRÔ REPÚBLICA', 200, 9, NOW(), NOW(), NULL)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM subdivision
      WHERE id BETWEEN 1 AND 8
    `);
  }
}
