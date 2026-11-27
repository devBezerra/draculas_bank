import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPropertyBuildings1795806977866 implements MigrationInterface {
    name = 'AddPropertyBuildings1795806977866'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` ADD \`house_count\` int NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE \`property\` ADD \`has_hotel\` tinyint NOT NULL DEFAULT 0`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` DROP COLUMN \`has_hotel\``);
        await queryRunner.query(`ALTER TABLE \`property\` DROP COLUMN \`house_count\``);
    }

}
