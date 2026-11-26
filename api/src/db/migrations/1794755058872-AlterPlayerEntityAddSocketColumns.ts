import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterPlayerEntityAddSocketColumns1794755058872 implements MigrationInterface {
    name = 'AlterPlayerEntityAddSocketColumns1794755058872'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` ADD \`isConnected\` tinyint NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE \`player\` ADD \`isActive\` tinyint NOT NULL DEFAULT 1`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` DROP COLUMN \`isActive\``);
        await queryRunner.query(`ALTER TABLE \`player\` DROP COLUMN \`isConnected\``);
    }

}
