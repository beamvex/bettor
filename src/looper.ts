export const mainLooper = async (callback: () => Promise<boolean>) => {
  const wrapper = (resolve) => {
    setTimeout(async () => {
      const finished = await callback();
      if (finished) {
        resolve({});
      } else {
        wrapper(resolve);
      }
    }, 250);
  };
  await new Promise((resolve) => wrapper(resolve));
};

export const ayncMap = async <T>(
  toMap: T[],
  callback: (element: T) => Promise<void | Record<string, any>>
): Promise<Record<string, any>[]> => {
  const result: Record<string, any>[] = [];

  const wrapper = async (resolve, index) => {
    const finished = index >= toMap.length;

    //
    if (finished) {
      resolve({});
    } else {
      const res = await callback(toMap[index]);
      if (res) {
        result.push(res);
      } else {
        result.push(toMap[index]);
      }
      wrapper(resolve, index + 1);
    }
  };
  await new Promise((resolve) => wrapper(resolve, 0));
  return result;
};
