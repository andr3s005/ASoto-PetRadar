import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import {
  buildMatchEmailTemplate,
  FoundPetEmailData,
  LostPetEmailData,
} from './templates/email-template';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly notificationEmailCc: string;
  private readonly mailFrom: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('MAIL_HOST');
    const port = this.configService.get<number>('MAIL_PORT');
    const user = this.configService.get<string>('MAIL_USER');
    const pass = this.configService.get<string>('MAIL_PASSWORD');

    this.mailFrom =
      this.configService.get<string>('MAIL_FROM') ??
      '"PetRadar" <ivansg1605@gmail.com>';
    this.notificationEmailCc =
      this.configService.get<string>('NOTIFICATION_EMAIL') ??
      'admin@petradar.com';

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: false,
      auth: {
        user,
        pass,
      },
    });
  }

  async sendLostPetMatchNotification(params: {
    to: string;
    lostPet: LostPetEmailData;
    foundPet: FoundPetEmailData;
    mapUrl?: string | null;
  }): Promise<void> {
    const { to, lostPet, foundPet, mapUrl } = params;

    try {
      const subject = `Posible coincidencia para tu mascota perdida (${lostPet.name})`;
      const html = buildMatchEmailTemplate(lostPet, foundPet, mapUrl);

      await this.transporter.sendMail({
        from: this.mailFrom,
        to,
        cc: this.notificationEmailCc,
        subject,
        html,
      });

      this.logger.log(
        `Correo de coincidencia enviado a ${to} (CC: ${this.notificationEmailCc})`,
      );
    } catch (error) {
      this.logger.error(
        `Error enviando notificación de coincidencia a ${to}`,
        error as Error,
      );
    }
  }
}

