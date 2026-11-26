import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPropertyTable1795698634727 implements MigrationInterface {
    name = 'AddPropertyTable1795698634727'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`property\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`room_id\` int NOT NULL, \`player_id\` int NOT NULL, \`company_id\` int NULL, \`lot_id\` int NULL, \`subway_station_id\` int NULL, \`is_mortgaged\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`subway_station\` ADD CONSTRAINT \`FK_2e6acfd0e9c83c9f3333d16bb7d\` FOREIGN KEY (\`subdivision_id\`) REFERENCES \`subdivision\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`subway_station\` DROP FOREIGN KEY \`FK_2e6acfd0e9c83c9f3333d16bb7d\``);
        await queryRunner.query(`DROP TABLE \`property\``);
    }

}
