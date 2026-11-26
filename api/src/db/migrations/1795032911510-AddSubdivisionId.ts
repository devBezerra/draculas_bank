import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSubdivisionId1795032911510 implements MigrationInterface {
    name = 'AddSubdivisionId1795032911510'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`subway_station\` DROP COLUMN \`orderNumber\``);
        await queryRunner.query(`ALTER TABLE \`company\` ADD \`order_number\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`subway_station\` ADD \`order_number\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`subway_station\` ADD \`subdivision_id\` int NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`subway_station\` DROP COLUMN \`subdivision_id\``);
        await queryRunner.query(`ALTER TABLE \`subway_station\` DROP COLUMN \`order_number\``);
        await queryRunner.query(`ALTER TABLE \`company\` DROP COLUMN \`order_number\``);
        await queryRunner.query(`ALTER TABLE \`subway_station\` ADD \`orderNumber\` int NOT NULL`);
    }

}
