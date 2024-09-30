function checkImageAvailability(imageUrl, defaultUrl, callback) {
    const img = new Image();
    img.src = imageUrl;
  
    img.onload = () => callback(imageUrl);  // Image exists
    img.onerror = () => callback(defaultUrl); // Image does not exist (404)
  }
  
  export default checkImageAvailability;
  