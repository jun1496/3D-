/**
 * THREE.js wrapper
 * for IE ローカルファイル読込ラッパー
 * XMLHttpRequestがローカルファイルを読めないため
 */
(function() {
  var loadWrapper =  function (url, onLoad, onProgress, onError) {
    var res = undefined;
    $.ajax(
      {
        type: "GET",
        async: false,
        url: url,
        dataType:"text",
        success: function(response) {
          res = response;
          THREE.Cache.add(url, response);
          if (onLoad) onLoad(response);
        },
        error: function(req, status, e) {
          if (onError) onError(e);
        }
      });
    return res;
  };

  THREE.XHRLoader.prototype.load = function(url, onLoad, onProgress, onError) {
    return loadWrapper(url, onLoad, onProgress, onError);
  };

  if (THREE.VRMLLoader) {
    THREE.VRMLLoader.prototype.load = function(url, callback) {
      var that = this;
      loadWrapper(url, function(response) {
        var obj = that.parse(response);
        if (callback) callback(obj);
      });
    };
  }
})();
