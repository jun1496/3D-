/**
 * 3D model json ver.
 */
jQuery(function ($) {
  var Config = window.Config;
  if (Config === undefined) {
    console.warn('Config is not specified.');
    return;
  }

  /**
   * 3D model viewer 制御クラス
   */
  var ModelViewer = function (target) {
    var $target = $(target);
    var _scene = undefined;
    var _controls = undefined;
    var _rendeler = undefined;
    var _model = undefined;

    this.zoomIn = function () {
      zoomCamera(0.01);
    };
    this.zoomOut = function () {
      zoomCamera(-0.01);
    };
    var zoomCamera = function (delta) {
      _controls.zoomDelta(delta);
    };

    var makeCamera = function (width, height) {
      var fov = 30; // 画角
      var aspect = width / height;
      var near = 1; // これより近くは非表示
      var far = 20000; // これより遠くは非表示
      var camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
      var pos = Config.cameraPos;
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt({ x: 0, y: 0, z: 0 });
      return camera;
    };

    var makeRenderer = function (width, height) {
      var renderer;
      if (Detector.webgl) {
        renderer = new THREE.WebGLRenderer();
      } else {
        renderer = new THREE.CanvasRenderer();
        renderer.shadowMapEnabled = false;
      }
      renderer.setSize(width, height);
      var clearColor = Config.clearColor;
      renderer.setClearColor(clearColor);
      $target.empty();
      $target.append(renderer.domElement);
      return renderer;
    };

    var makeDirectLight = function (x, y, z, i) {
      var light = new THREE.DirectionalLight(0xffffff, i);
      light.position.set(x, y, z);
      return light;
    };

    var makeAmbientlight = function () {
      var ambient = Config.ambientLight;
      return new THREE.AmbientLight(ambient);
    };

    var makeHemilight = function (x, y, z, i) {
      var light = new THREE.HemisphereLight(0xffffff, 0x0, 1);
      light.color.setHSL(0, 0, i);
      light.groundColor.setHSL(0, 0, 0.1);
      light.position.set(x, y, z);
      return light;
    };

    var makeControls = function (camera) {
      _controls = new THREE.TrackballControls(camera, $target.get(0));
      _controls.rotateSpeed = 4; // マウス感度設定
      return _controls;
    };

    var initViewer = function () {
      var size = calcSize();

      _scene = new THREE.Scene();
      $.each(Config.directLight || [], function (_, conf) {
        _scene.add(makeDirectLight.apply(null, conf));
      });
      $.each(Config.hemiLight || [], function (_, conf) {
        _scene.add(makeHemilight.apply(null, conf));
      });
      _scene.add(makeAmbientlight());

      _rendeler = makeRenderer(size.width, size.height);

      var camera = makeCamera(size.width, size.height);
      var controls = makeControls(camera);

      (function renderLoop() {
        requestAnimationFrame(renderLoop);
        _rendeler.render(_scene, camera);
        controls.update();

        if (_model) {
          var quaternion = controls.targetQuaternion;
          _model.quaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
        }
      })();
    };

    this.loadModel = function (modelId) {
      loadJson(modelId);
      var caption = _modelInfo[modelId].caption;
      if (caption) {
        $('#caption').html(caption).show();
      } else {
        $('#caption').hide();
      }
    };

    var loadJson = function (modelId) {
      var loader = new THREE.JSONLoader();
      var model = loader.parse(window.allModels[modelId], 'model/');
      var geometry = model.geometry;
      var materials = model.materials;
      clearScene(_scene);
      var mesh;
      if (materials) {
        mesh = new THREE.Mesh(geometry, new THREE.MeshFaceMaterial(materials));
      } else {
        mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ color: 0x999999 }));
      }
      _model = mesh;
      _scene.add(mesh);
    };

    var loadVrml = function (modelFile) {
      var loader = new THREE.VRMLLoader();
      loader.load('model/' + modelFile, function (e) {
        clearScene(_scene);
        $(e.children).each(function () {
          _model = this;
          _scene.add(this);
        });
      });
    };

    var clearScene = function (scene) {
      $(scene.children).each(function () {
        var type = this.type || '';
        if (type == 'Object3D' || type == 'Mesh') _scene.remove(this);
      });
    };

    var calcSize = function () {
      var width = $target[0].clientWidth;
      var height = width;
      return { width: width, height: height };
    };

    this.resetCamera = function () {
      _controls.reset();
    };

    this.resizeRendeler = function () {
      var size = calcSize();
      _rendeler.setSize(size.width, size.height);
    };

    initViewer();
  };

  /// initialize

  var _modelInfo = {};
  var initModelInfo = function (models) {
    $.each(models, function (_, info) {
      _modelInfo[info.id] = info;
    });
  };

  var initSelect = function (viewer, models) {
    var $select = $('#modelName');
    $.each(models, function (_, info) {
      $('<option/>')
        .attr({
          value: info.id
        })
        .text(info.name)
        .appendTo($select);
    });
    $select
      .selectmenu({})
      .on('selectmenuchange', function (e, ui) {
        var val = $(this).val();
        console.log(val);
        viewer.loadModel(val);
      })
      .trigger('selectmenuchange');
  };

  var initResetButton = function (viewer) {
    $('#btnCameraReset').click(function () {
      viewer.resetCamera();
    });
  };

  var initZoomButtons = function (viewer) {
    $('#btnZoomIn').click(function () {
      viewer.zoomIn();
    });
    $('#btnZoomOut').click(function () {
      viewer.zoomOut();
    });
  };

  var initResizeEvent = function (viewer) {
    $(window).resize(function () {
      resizeModelField();

      viewer.resizeRendeler();
    });
  };

  var initialize = function () {
    var models = modelList['models'];
    if (models) {
      initModelInfo(models);
      var viewer = new ModelViewer('#modelField');
      initSelect(viewer, models);
      initResetButton(viewer);
      initZoomButtons(viewer);
      initResizeEvent(viewer);
    }
  };

  var resizeModelField = function () {
    var windowWidth = window.innerWidth;
    var windowHeight = window.parent ? window.parent.innerHeight : window.outerHeight;
    var width = Math.min(windowWidth, windowHeight - 180);
    var height = width;
    $('#modelField').css('width', width + 'px');
    $('#modelField').css('height', height + 'px');

    $('#caption').css('width', width + 'px');
  };

  resizeModelField();
  try {
    initialize();
  } catch (e) {
    console.log(e);
  }
});
