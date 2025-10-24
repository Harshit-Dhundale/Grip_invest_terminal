// src/products/products.controller.ts
import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ProductFilterDto } from './dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private svc: ProductsService) {}

  @Get()
  list(@Query() q: ProductFilterDto) {
    return this.svc.listPaged(q);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('recommend')
  recommend(@CurrentUser() user: any) {
    return this.svc.recommendForUser(user.sub);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Post()
  @Roles('admin')
  create(@CurrentUser() user: any, @Body() dto: CreateProductDto) {
    return this.svc.create(user.email, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Patch(':id')
  @Roles('admin')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.svc.update(user.email, id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @Roles('admin')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.svc.remove(user.email, id);
  }
}
