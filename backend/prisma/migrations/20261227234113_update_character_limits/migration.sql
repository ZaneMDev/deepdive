/*
  Warnings:

  - You are about to alter the column `content` on the `comment` table. The data in that column could be lost. The data in that column will be cast from `VarChar(1000)` to `VarChar(480)`.
  - You are about to alter the column `name` on the `group` table. The data in that column could be lost. The data in that column will be cast from `VarChar(25)` to `VarChar(20)`.
  - You are about to alter the column `description` on the `group` table. The data in that column could be lost. The data in that column will be cast from `VarChar(500)` to `VarChar(480)`.
  - You are about to alter the column `title` on the `post` table. The data in that column could be lost. The data in that column will be cast from `VarChar(100)` to `VarChar(64)`.
  - You are about to alter the column `body` on the `post` table. The data in that column could be lost. The data in that column will be cast from `VarChar(1000)` to `VarChar(640)`.
  - You are about to alter the column `username` on the `user` table. The data in that column could be lost. The data in that column will be cast from `VarChar(20)` to `VarChar(16)`.
  - You are about to alter the column `bio` on the `user` table. The data in that column could be lost. The data in that column will be cast from `VarChar(200)` to `VarChar(160)`.

*/
-- AlterTable
ALTER TABLE `comment` MODIFY `content` VARCHAR(480) NOT NULL;

-- AlterTable
ALTER TABLE `group` MODIFY `name` VARCHAR(20) NOT NULL,
    MODIFY `description` VARCHAR(480) NULL;

-- AlterTable
ALTER TABLE `post` MODIFY `title` VARCHAR(64) NOT NULL,
    MODIFY `body` VARCHAR(640) NULL;

-- AlterTable
ALTER TABLE `user` MODIFY `username` VARCHAR(16) NOT NULL,
    MODIFY `bio` VARCHAR(160) NULL;
