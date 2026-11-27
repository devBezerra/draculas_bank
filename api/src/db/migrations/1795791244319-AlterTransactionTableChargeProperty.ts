import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTransactionTableChargeProperty1795791244319 implements MigrationInterface {
    name = 'AlterTransactionTableChargeProperty1795791244319'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD \`auctionPropertyType\` enum ('LOT', 'COMPANY', 'SUBWAY_STATION') NULL`);
        await queryRunner.query(`ALTER TABLE \`transaction\` ADD \`auctionPropertyId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`player\` CHANGE \`pawn\` \`pawn\` enum ('DOG', 'CAT', 'SHIP', 'CAR', 'DUCK', 'TOPHAT', 'THIMBLE', 'PENGUIM') NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`player\` CHANGE \`pawn\` \`pawn\` enum ('CAR', 'SHIP', 'CAT', 'DOG') NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP COLUMN \`auctionPropertyId\``);
        await queryRunner.query(`ALTER TABLE \`transaction\` DROP COLUMN \`auctionPropertyType\``);
    }

}
