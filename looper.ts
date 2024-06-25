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
