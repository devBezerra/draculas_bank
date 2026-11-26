import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterPlayerAndRoomTable1794668027745 implements MigrationInterface {
    name = 'AlterPlayerAndRoomTable1794668027745'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` ADD \`room_id\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`player\` ADD CONSTRAINT \`FK_1b9dc0cfae7a7e69999acd0547f\` FOREIGN KEY (\`room_id\`) REFERENCES \`room\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` DROP FOREIGN KEY \`FK_1b9dc0cfae7a7e69999acd0547f\``);
        await queryRunner.query(`ALTER TABLE \`player\` DROP COLUMN \`room_id\``);
    }

}
