import { CategoryDto } from '../app/core/api.models';

/** @deprecated Prefer CategoryDto from app/core/api.models. */
export type Icategory = Pick<CategoryDto, 'id' | 'name'>;
