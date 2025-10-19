-- CreateEnum
CREATE TYPE "NotifTemplateStatus" AS ENUM ('draft', 'public', 'cancel');

-- CreateEnum
CREATE TYPE "NotifChannelStatus" AS ENUM ('queued', 'sent', 'delivered', 'failed');

-- CreateEnum
CREATE TYPE "NotifCategoryStatus" AS ENUM ('active', 'inactive', 'deleted');

-- CreateTable
CREATE TABLE "notification_categories" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "NotifCategoryStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_templates" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "template_category_id" UUID NOT NULL,
    "subject_tmpl" TEXT NOT NULL,
    "body_tmpl" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "is_used" BOOLEAN NOT NULL,
    "status" "NotifTemplateStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "template_id" UUID NOT NULL,
    "data" JSONB NOT NULL,
    "priority" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_recipients" (
    "id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "receiver_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_inapp_channels" (
    "id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "status" "NotifChannelStatus" NOT NULL,
    "read_at" TIMESTAMP(3),

    CONSTRAINT "notification_inapp_channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_email_channels" (
    "id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "status" "NotifChannelStatus" NOT NULL,

    CONSTRAINT "notification_email_channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_telegram_channels" (
    "id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "telegram_chat_id" TEXT NOT NULL,
    "status" "NotifChannelStatus" NOT NULL,

    CONSTRAINT "notification_telegram_channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_telegrams" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "telegram_chat_id" TEXT NOT NULL,

    CONSTRAINT "user_telegrams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "email" VARCHAR(50) NOT NULL,
    "phone" VARCHAR(15) NOT NULL,
    "password" VARCHAR(60) NOT NULL,
    "avatar" TEXT,
    "role" TEXT NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "token_version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" UUID NOT NULL,
    "money_to_point_rate" INTEGER NOT NULL,
    "min_event_duration_minutes" INTEGER NOT NULL,
    "min_event_lead_days" INTEGER NOT NULL,
    "max_reservation_hold_minutes" INTEGER NOT NULL,
    "min_selling_duration_minutes" INTEGER NOT NULL,
    "payment_fee_percent" DECIMAL(65,30) NOT NULL,
    "max_full_refund_hours" INTEGER NOT NULL,
    "system_email" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "in_used" BOOLEAN NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notification_categories_status_name_idx" ON "notification_categories"("status", "name");

-- CreateIndex
CREATE INDEX "notification_templates_status_template_category_id_idx" ON "notification_templates"("status", "template_category_id");

-- CreateIndex
CREATE INDEX "notification_recipients_notification_id_idx" ON "notification_recipients"("notification_id");

-- CreateIndex
CREATE INDEX "notification_inapp_channels_recipient_id_status_id_idx" ON "notification_inapp_channels"("recipient_id", "status", "id");

-- CreateIndex
CREATE INDEX "notification_email_channels_recipient_id_status_id_idx" ON "notification_email_channels"("recipient_id", "status", "id");

-- CreateIndex
CREATE INDEX "notification_telegram_channels_recipient_id_status_id_idx" ON "notification_telegram_channels"("recipient_id", "status", "id");

-- CreateIndex
CREATE INDEX "user_telegrams_user_id_idx" ON "user_telegrams"("user_id");

-- AddForeignKey
ALTER TABLE "notification_templates" ADD CONSTRAINT "notification_templates_template_category_id_fkey" FOREIGN KEY ("template_category_id") REFERENCES "notification_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "notification_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_recipients" ADD CONSTRAINT "notification_recipients_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_recipients" ADD CONSTRAINT "notification_recipients_receiver_id_fkey" FOREIGN KEY ("receiver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_inapp_channels" ADD CONSTRAINT "notification_inapp_channels_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "notification_recipients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_email_channels" ADD CONSTRAINT "notification_email_channels_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "notification_recipients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_telegram_channels" ADD CONSTRAINT "notification_telegram_channels_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "notification_recipients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_telegrams" ADD CONSTRAINT "user_telegrams_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
