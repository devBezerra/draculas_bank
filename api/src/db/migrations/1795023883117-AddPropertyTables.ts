import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPropertyTables1795023883117 implements MigrationInterface {
    name = 'AddPropertyTables1795023883117'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`subdivision\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`orderNumber\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`lot\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`order_number\` int NOT NULL, \`title\` varchar(255) NOT NULL, \`buy_value\` int NOT NULL, \`hent_value\` int NOT NULL, \`hent_one_house_value\` int NOT NULL, \`hent_two_house_value\` int NOT NULL, \`hent_three_house_value\` int NOT NULL, \`hent_four_house_value\` int NOT NULL, \`hent_hotel_value\` int NOT NULL, \`build_house_value\` int NOT NULL, \`build_hotel_value\` int NOT NULL, \`hypothec_value\` int NOT NULL, \`pay_hypothec_value\` int NOT NULL, \`subdivision_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`company\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`title\` varchar(255) NOT NULL, \`buy_value\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`subway_station\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`orderNumber\` int NOT NULL, \`buy_value\` int NOT NULL, \`title\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`transaction\` CHANGE \`description\` \`description\` enum ('STARTPOINT', 'BUY', 'HENT', 'HYPOTHEC', 'PAYHYPOTHEC', 'LUCK', 'SAFE', 'INCOMETAX', 'WEALHTAX', 'EXITPRISON', 'BUILDHOUSE', 'BUILDHOTEL', 'SELLHOUSE', 'SELLHOTEL') NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lot\` ADD CONSTRAINT \`FK_87a0c712745387bf2766357c7cf\` FOREIGN KEY (\`subdivision_id\`) REFERENCES \`subdivision\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lot\` DROP FOREIGN KEY \`FK_87a0c712745387bf2766357c7cf\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` CHANGE \`description\` \`description\` enum ('STARTPOINT', 'BUY', 'HENT', 'HYPOTHEC', 'LUCK', 'SAFE', 'INCOMETAX', 'WEALHTAX', 'EXITPRISON', 'BUILDHOUSE', 'BUILDHOTEL', 'SELLHOUSE', 'SELLHOTEL') NOT NULL`);
        await queryRunner.query(`DROP TABLE \`subway_station\``);
        await queryRunner.query(`DROP TABLE \`company\``);
        await queryRunner.query(`DROP TABLE \`lot\``);
        await queryRunner.query(`DROP TABLE \`subdivision\``);
    }

}
