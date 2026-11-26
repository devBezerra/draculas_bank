import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCompanies1795032911513 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO company (
        order_number,
        title,
        buy_value,
        created_at,
        updated_at,
        deleted_at
      )
      VALUES
        (8, 'COMPANHIA ELÉTRICA', 150, NOW(), NOW(), NULL),
        (21, 'COMPANHIA DE DISTRIBUIÇÃO DE ÁGUA', 150, NOW(), NOW(), NULL)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM subdivision
      WHERE id BETWEEN 1 AND 8
    `);
  }
}
