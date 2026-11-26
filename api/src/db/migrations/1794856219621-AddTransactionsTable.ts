import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTransactionsTable1794856219621 implements MigrationInterface {
    name = 'AddTransactionsTable1794856219621'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`transaction\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`type\` enum ('TRANSFER', 'CHARGE') NOT NULL, \`status\` enum ('PENDING', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING', \`amount\` int NOT NULL, \`created_by_id\` int NULL, \`description\` enum ('STARTPOINT', 'BUY', 'HENT', 'HYPOTHEC', 'LUCK', 'SAFE', 'INCOMETAX', 'WEALHTAX', 'EXITPRISON', 'BUILDHOUSE', 'BUILDHOTEL', 'SELLHOUSE', 'SELLHOTEL') NOT NULL, \`completedAt\` datetime NULL, \`sender_id\` int NULL, \`receiver_id\` int NULL, \`approved_by_id\` int NULL, \`room_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_91a42be8fb1ac791a24fdf65048\` FOREIGN KEY (\`sender_id\`) REFERENCES \`player\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_7f8c694d3eb02b8fc73d85b0330\` FOREIGN KEY (\`receiver_id\`) REFERENCES \`player\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_e76b9dd604f372bd652b748aced\` FOREIGN KEY (\`created_by_id\`) REFERENCES \`player\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_510a06d13b5f733005dd616e6ba\` FOREIGN KEY (\`approved_by_id\`) REFERENCES \`player\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD CONSTRAINT \`FK_8a245154a06f088c003dfe1ceb9\` FOREIGN KEY (\`room_id\`) REFERENCES \`room\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_8a245154a06f088c003dfe1ceb9\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_510a06d13b5f733005dd616e6ba\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_e76b9dd604f372bd652b748aced\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_7f8c694d3eb02b8fc73d85b0330\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP FOREIGN KEY \`FK_91a42be8fb1ac791a24fdf65048\``);
        await queryRunner.query(`DROP TABLE \`transaction\``);
    }

}
