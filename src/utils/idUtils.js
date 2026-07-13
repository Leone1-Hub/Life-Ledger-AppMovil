export const generateId = () => {
  const random = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `c_${time}_${random}`;
};

export default generateId;
