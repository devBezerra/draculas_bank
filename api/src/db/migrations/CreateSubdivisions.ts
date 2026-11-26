import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSubdivisions1795032911511 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO subdivision (
        id,
        orderNumber,
        created_at,
        updated_at,
        deleted_at
      )
      VALUES
        (1, 1, NOW(), NOW(), NULL),
        (2, 2, NOW(), NOW(), NULL),
        (3, 3, NOW(), NOW(), NULL),
        (4, 4, NOW(), NOW(), NULL),
        (5, 5, NOW(), NOW(), NULL),
        (6, 6, NOW(), NOW(), NULL),
        (7, 7, NOW(), NOW(), NULL),
        (8, 8, NOW(), NOW(), NULL),
        (9, 9, NOW(), NOW(), NULL)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM subdivision
      WHERE id BETWEEN 1 AND 9
    `);
  }
}
