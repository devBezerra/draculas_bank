import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterRoomTableAddPassword1794862328883 implements MigrationInterface {
    name = 'AlterRoomTableAddPassword1794862328883'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`room\` ADD \`password\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`room\` DROP COLUMN \`password\``);
    }

}
