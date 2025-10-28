export interface BarChartRaceItemDto {
  year: number;
  categories: CategoryDto[];
}

export interface CategoryDto {
    name: string;
    value: number;
}