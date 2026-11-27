import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTransactionTableAddPropertyColumn1795735950074 implements MigrationInterface {
    name = 'AlterTransactionTableAddPropertyColumn1795735950074'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD \`property_id\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_21a559b0f11e895fbe42fc3cbd8\` FOREIGN KEY (\`property_id\`) REFERENCES \`property\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_21a559b0f11e895fbe42fc3cbd8\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP COLUMN \`property_id\``);
    }

}
