export const isPayloadAllSet = payload => {
    for (let key in payload) {
      if (!payload[key]) {
        return false;
      }
    }
    return true;
  }