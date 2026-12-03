import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";

const CUID = /^c[a-z0-9]{20,}$/i;

@Injectable()
export class ParseCuidPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!CUID.test(value))
      throw new BadRequestException(`"${value}" is not a valid id`);
    return value;
  }
}
