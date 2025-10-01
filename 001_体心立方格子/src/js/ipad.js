jQuery(function($) {
  var height = 665;
  var $cont = $("#container").css({
    height: height + "px"
  });
  $("#modelField").css({
    height: height + "px",
    overflow: "hidden"
  });
  $("#caption").css({
    top: (height - 40) + "px"
  });
  $("<div/>")
    .text("ドラッグ,スワイプ：回転／ホイール,ピンチアウト・イン：拡大・縮小／右ドラッグ,二本指スワイプ：平行移動")
    .css({
      position: "absolute",
      backgroundColor: "#ccc",
      width: $cont.width() + "px",
      height: "24px",
      top: 0,
      left: 0,
      fontSize: "16px",
      lineHeight: "24px",
      textAlign: "center"
    }).appendTo($("body"));
  $("#controls").css({
    top: "40px"
  });
});
