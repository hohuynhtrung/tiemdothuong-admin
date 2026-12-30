// đổi ISO sang giá trị cho input datetime-local theo giờ máy
export const toLocalInput = (value) => {
  const d = value ? new Date(value) : new Date();
  return new Date(d - d.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};
export const toISO = (value) => new Date(value).toISOString();
