import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterPropertyTableisMortgagedBoolean1795735781093 implements MigrationInterface {
    name = 'AlterPropertyTableisMortgagedBoolean1795735781093'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` DROP COLUMN \`is_mortgaged\``);
        await queryRunner.query(`ALTER TABLE \`property\` ADD \`is_mortgaged\` tinyint NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` DROP COLUMN \`is_mortgaged\``);
        await queryRunner.query(`ALTER TABLE \`property\` ADD \`is_mortgaged\` int NOT NULL`);
    }

}
