import { Body, Controller, Get, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { PeopleService } from './people.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

class CreatePersonDto {
  @IsIn(['candidate', 'employee', 'alumni', 'contractor'])
  personType!: 'candidate' | 'employee' | 'alumni' | 'contractor';

  @IsString() @MinLength(1) @MaxLength(80)
  firstName!: string;

  @IsString() @MinLength(1) @MaxLength(80)
  lastName!: string;

  @IsEmail() @MaxLength(160)
  email!: string;

  @IsOptional() @IsString() @MaxLength(40)
  phone?: string;
}

@Controller('people')
@UseGuards(JwtAuthGuard)
/**
 * PeopleController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class PeopleController {
  constructor(private readonly people: PeopleService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePersonDto) {
    return this.people.create({ tenantId: user.tenantId, ...dto });
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.people.listByTenant(user.tenantId);
  }

  @Get(':id')
  async getById(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const person = await this.people.findById(user.tenantId, id);
    if (!person) throw new NotFoundException('Person not found');
    return person;
  }
}
