import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterPlayerEntityAddPassword1794682470683 implements MigrationInterface {
    name = 'AlterPlayerEntityAddPassword1794682470683'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` ADD \`password\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` DROP COLUMN \`password\``);
    }

}
