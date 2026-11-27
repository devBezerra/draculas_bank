import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterPropertyTableAddRelations1795802768842 implements MigrationInterface {
    name = 'AlterPropertyTableAddRelations1795802768842'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` ADD CONSTRAINT \`FK_70df392119354c147bfd34e14c7\` FOREIGN KEY (\`lot_id\`) REFERENCES \`lot\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`property\` ADD CONSTRAINT \`FK_3cb2240ce1994061e5367855b33\` FOREIGN KEY (\`company_id\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`property\` ADD CONSTRAINT \`FK_dc0dbde5e698ba59e0493407377\` FOREIGN KEY (\`subway_station_id\`) REFERENCES \`subway_station\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`property\` DROP FOREIGN KEY \`FK_dc0dbde5e698ba59e0493407377\``);
        await queryRunner.query(`ALTER TABLE \`property\` DROP FOREIGN KEY \`FK_3cb2240ce1994061e5367855b33\``);
        await queryRunner.query(`ALTER TABLE \`property\` DROP FOREIGN KEY \`FK_70df392119354c147bfd34e14c7\``);
    }

}
