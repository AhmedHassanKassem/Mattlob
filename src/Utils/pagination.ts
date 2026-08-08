export const range = (start: number, end: number): number[] =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

export const getPageNumbers = (
  pageNum: number,
  totalPages: number
): (number | string)[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const nums: (number | string)[] = [1];

  if (pageNum > 3) {
    nums.push('...');
  }

  if (pageNum >= totalPages - 2) {
    nums.push(...range(Math.max(totalPages - 3, 2), totalPages - 1));
  } else {
    nums.push(
      ...range(Math.max(pageNum - 1, 2), Math.min(pageNum + 1, totalPages - 1))
    );
  }

  if (pageNum < totalPages - 2) {
    nums.push('...');
  }

  nums.push(totalPages);

  return nums;
};
