import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLots1795032911512 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO lot (
        order_number,
        title,
        buy_value,
        hent_value,
        hent_one_house_value,
        hent_two_house_value,
        hent_three_house_value,
        hent_four_house_value,
        hent_hotel_value,
        build_house_value,
        build_hotel_value,
        hypothec_value,
        pay_hypothec_value,
        subdivision_id,
        created_at,
        updated_at,
        deleted_at
      )
      VALUES
        (1, 'AVENIDA SUMARÉ', 60, 2, 10, 30, 90, 160, 250, 50, 50, 30, 33, 1, NOW(), NOW(), NULL),
        (2, 'PRAÇA DA SÉ', 60, 4, 20, 60, 180, 320, 450, 50, 50, 30, 33, 1, NOW(), NOW(), NULL),
        
        (4, 'RUA 25 DE MARÇO', 100, 6, 30, 90, 270, 400, 550, 50, 50, 50, 55, 2, NOW(), NOW(), NULL),
        (5, 'AVENIDA SÃO JOÃO', 100, 6, 30, 90, 270, 400, 550, 50, 50, 50, 55, 2, NOW(), NOW(), NULL),
        (6, 'AVENIDA PAULISTA', 120, 8, 40, 100, 300, 450, 600, 50, 50, 60, 66, 2, NOW(), NOW(), NULL),
        (7, 'AVENIDA VIEIRA SOUTO', 140, 10, 50, 150, 450, 625, 750, 100, 100, 70, 77, 3, NOW(), NOW(), NULL),
        
        (9, 'NITERÓI', 140, 10, 50, 150, 450, 625, 750, 100, 100, 70, 77, 3, NOW(), NOW(), NULL),
        (10, 'AVENIDA ATLÂNTICA', 160, 12, 60, 180, 500, 700, 900, 100, 100, 80, 88, 3, NOW(), NOW(), NULL),
        
        (12, 'AVENIDA PRESIDENTE JUSCELINO KUBITSCHEK', 180, 14, 70, 200, 550, 750, 950, 100, 100, 90, 99, 4, NOW(), NOW(), NULL),
        (13, 'AVENIDA ENGENHEIRO LUIS CARLOS BERRINI', 180, 14, 70, 200, 550, 750, 950, 100, 100, 90, 99, 4, NOW(), NOW(), NULL),
        (14, 'AVENIDA BRIGADEIRO FARIA LIMA', 200, 16, 80, 220, 600, 800, 1000, 100, 100, 100, 110, 4, NOW(), NOW(), NULL),
        (15, 'IPANEMA', 220, 18, 90, 250, 700, 875, 1050, 150, 150, 110, 121, 5, NOW(), NOW(), NULL),
        (16, 'LEBLON', 220, 18, 90, 250, 700, 875, 1050, 150, 150, 110, 121, 5, NOW(), NOW(), NULL),
        (17, 'COPACABANA', 240, 20, 100, 300, 750, 925, 1100, 150, 150, 120, 132, 5, NOW(), NOW(), NULL),
        
        (19, 'AVENIDA CIDADE JARDIM', 260, 22, 110, 330, 800, 975, 1150, 150, 150, 130, 143, 6, NOW(), NOW(), NULL),
        (20, 'PACAEMBU', 260, 22, 110, 330, 800, 975, 1150, 150, 150, 130, 143, 6, NOW(), NOW(), NULL),
        
        (22, 'IBIRAPUERA', 280, 24, 120, 360, 850, 1025, 1200, 150, 150, 140, 154, 6, NOW(), NOW(), NULL),
        (23, 'BARRA DA TIJUCA', 300, 26, 130, 390, 900, 1100, 1275, 200, 200, 150, 165, 7, NOW(), NOW(), NULL),
        (24, 'JARDIM BOTÂNICO', 300, 26, 130, 390, 900, 1100, 1275, 200, 200, 150, 165, 7, NOW(), NOW(), NULL),
        (25, 'LAGOA RODRIGO DE FREITAS', 320, 28, 150, 450, 1000, 1200, 1400, 200, 200, 160, 176, 7, NOW(), NOW(), NULL),
        
        (27, 'AVENIDA MORUMBI', 350, 35, 175, 500, 1100, 1300, 1500, 200, 200, 175, 193, 8, NOW(), NOW(), NULL),
        (28, 'RUA OSCAR FREIRE', 400, 50, 200, 600, 1400, 1700, 2000, 200, 200, 200, 220, 8, NOW(), NOW(), NULL)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM lot
      WHERE order_number BETWEEN 1 AND 22
    `);
  }
}
