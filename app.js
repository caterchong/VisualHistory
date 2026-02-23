// 等待Cesium和DOM加载完成
let initAttempts = 0;
const maxInitAttempts = 50; // 最多尝试5秒

function init() {
    initAttempts++;
    
    // 检查Cesium是否已加载，如果没有则等待
    if (typeof Cesium === 'undefined') {
        if (initAttempts < maxInitAttempts) {
            setTimeout(init, 100);
        } else {
            const loadingEl = document.getElementById('loading');
            if (loadingEl) {
                loadingEl.textContent = 'Cesium库加载超时，请检查网络连接';
                loadingEl.style.display = 'block';
            }
            console.error('Cesium加载超时');
        }
        return;
    }
    
    // 检查DOM是否准备好
    if (!document.getElementById('cesiumContainer')) {
        if (initAttempts < maxInitAttempts) {
            setTimeout(init, 100);
        } else {
            const loadingEl = document.getElementById('loading');
            if (loadingEl) {
                loadingEl.textContent = 'DOM元素未找到';
                loadingEl.style.display = 'block';
            }
            console.error('cesiumContainer元素未找到');
        }
        return;
    }

    // 隐藏加载提示
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
        loadingEl.style.display = 'none';
    }
    
    console.log('Cesium已加载，开始初始化...');

    try {
        // 初始化Cesium Viewer
        // 使用EllipsoidTerrainProvider作为基础地形，不需要令牌
        const viewer = new Cesium.Viewer('cesiumContainer', {
            terrainProvider: new Cesium.EllipsoidTerrainProvider(),
            baseLayerPicker: false,
            vrButton: false,
            geocoder: false,
            homeButton: false,
            infoBox: false,
            sceneModePicker: false,
            selectionIndicator: false,
            timeline: false,
            animation: false,
            fullscreenButton: true,
            navigationHelpButton: false,
            shouldAnimate: false
        });

        // 使用支持CORS的影像服务
        // Esri World Imagery通常支持CORS，适合开发使用
        try {
            viewer.imageryLayers.removeAll();
            viewer.imageryLayers.addImageryProvider(
                new Cesium.ArcGisMapServerImageryProvider({
                    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'
                })
            );
            console.log('使用Esri World Imagery服务');
        } catch (e) {
            console.warn('Esri影像加载失败，使用Cesium默认影像:', e);
            // 如果失败，保持Cesium的默认影像提供者
        }

        initializeApp(viewer);
        console.log('Cesium Viewer初始化成功');
    } catch (error) {
        const loadingEl = document.getElementById('loading');
        if (loadingEl) {
            loadingEl.textContent = '初始化失败: ' + error.message;
            loadingEl.style.display = 'block';
        }
        console.error('初始化错误:', error);
        console.error('错误堆栈:', error.stack);
    }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function initializeApp(viewer) {
    // 设置以中国为中心的地图视图
    // 中国中心点大约在：经度104度，纬度35度
    const chinaCenter = Cesium.Cartesian3.fromDegrees(104.0, 35.0, 2000000);

    // 设置初始视角：俯视45度，朝向正北
    const fixedHeading = Cesium.Math.toRadians(0); // 正北方向
    const fixedPitch = Cesium.Math.toRadians(-45); // 俯视45度
    const range = 3000000; // 初始高度

    viewer.camera.setView({
        destination: chinaCenter,
        orientation: {
            heading: fixedHeading,
            pitch: fixedPitch,
            roll: 0.0
        }
    });

    // 锁定相机朝向，保持俯视45度，朝向正北
    viewer.camera.lookAt(chinaCenter, new Cesium.HeadingPitchRange(fixedHeading, fixedPitch, range));

    // 启用地形和河流显示
    viewer.scene.globe.enableLighting = true;
    viewer.scene.globe.dynamicAtmosphereLighting = true;

    // 添加水体（河流、湖泊）高亮显示
    viewer.scene.globe.baseColor = Cesium.Color.WHITE;
    viewer.scene.globe.showWaterEffect = true;

    // 添加中国行政区标注（到市级）
    // 这里使用简化的方式，添加主要城市标注
    const majorCities = [
        { name: '北京', lon: 116.4074, lat: 39.9042 },
        { name: '上海', lon: 121.4737, lat: 31.2304 },
        { name: '广州', lon: 113.2644, lat: 23.1291 },
        { name: '深圳', lon: 114.0579, lat: 22.5431 },
        { name: '成都', lon: 104.0668, lat: 30.5728 },
        { name: '杭州', lon: 120.1551, lat: 30.2741 },
        { name: '武汉', lon: 114.3162, lat: 30.5810 },
        { name: '西安', lon: 108.9398, lat: 34.3416 },
        { name: '南京', lon: 118.7969, lat: 32.0603 },
        { name: '重庆', lon: 106.5516, lat: 29.5630 },
        { name: '天津', lon: 117.2008, lat: 39.0842 },
        { name: '苏州', lon: 120.5853, lat: 31.2989 },
        { name: '郑州', lon: 113.6401, lat: 34.7566 },
        { name: '长沙', lon: 112.9388, lat: 28.2282 },
        { name: '沈阳', lon: 123.4315, lat: 41.8057 },
        { name: '青岛', lon: 120.3826, lat: 36.0671 },
        { name: '大连', lon: 121.6147, lat: 38.9140 },
        { name: '济南', lon: 117.1205, lat: 36.6512 },
        { name: '哈尔滨', lon: 126.5358, lat: 45.8021 },
        { name: '石家庄', lon: 114.5149, lat: 38.0428 },
        { name: '昆明', lon: 102.7146, lat: 25.0492 },
        { name: '南昌', lon: 115.8921, lat: 28.6765 },
        { name: '福州', lon: 119.2965, lat: 26.0745 },
        { name: '合肥', lon: 117.2272, lat: 31.8206 },
        { name: '太原', lon: 112.5489, lat: 37.8706 },
        { name: '长春', lon: 125.3235, lat: 43.8171 },
        { name: '呼和浩特', lon: 111.7519, lat: 40.8414 },
        { name: '银川', lon: 106.2309, lat: 38.4872 },
        { name: '西宁', lon: 101.7782, lat: 36.6171 },
        { name: '乌鲁木齐', lon: 87.6168, lat: 43.8256 },
        { name: '拉萨', lon: 91.1409, lat: 29.6456 },
        { name: '海口', lon: 110.3308, lat: 20.0221 },
        { name: '南宁', lon: 108.3669, lat: 22.8170 }
    ];

    // 添加城市标注
    majorCities.forEach(city => {
        viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(city.lon, city.lat),
            label: {
                text: city.name,
                font: '14px Microsoft YaHei',
                fillColor: Cesium.Color.WHITE,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 2,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                pixelOffset: new Cesium.Cartesian2(0, -10),
                scale: 1.0
            },
            point: {
                pixelSize: 5,
                color: Cesium.Color.YELLOW,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 1
            }
        });
    });

    // 导航控制功能
    const moveSpeed = 50000; // 每次移动的距离（米）
    const heightChange = 100000; // 每次高度变化（米）

    // 获取当前相机位置和方向
    function getCurrentCameraState() {
        const camera = viewer.camera;
        const position = camera.position;
        const cartographic = Cesium.Cartographic.fromCartesian(position);
        const longitude = Cesium.Math.toDegrees(cartographic.longitude);
        const latitude = Cesium.Math.toDegrees(cartographic.latitude);
        const height = cartographic.height;
        
        return {
            longitude,
            latitude,
            height,
            heading: camera.heading,
            pitch: camera.pitch
        };
    }

    // 移动相机并保持视角
    function moveCamera(deltaLon, deltaLat, deltaHeight = 0) {
        const state = getCurrentCameraState();
        const newLon = state.longitude + deltaLon;
        const newLat = state.latitude + deltaLat;
        const newHeight = state.height + deltaHeight;
        
        const newPosition = Cesium.Cartesian3.fromDegrees(newLon, newLat, newHeight);
        
        viewer.camera.setView({
            destination: newPosition,
            orientation: {
                heading: fixedHeading, // 保持正北方向
                pitch: fixedPitch,     // 保持俯视45度
                roll: 0.0
            }
        });
    }

    // 北移
    document.getElementById('moveNorth').addEventListener('click', () => {
        const state = getCurrentCameraState();
        const deltaLat = moveSpeed / 111000; // 大约每度111公里
        moveCamera(0, deltaLat);
    });

    // 南移
    document.getElementById('moveSouth').addEventListener('click', () => {
        const state = getCurrentCameraState();
        const deltaLat = -moveSpeed / 111000;
        moveCamera(0, deltaLat);
    });

    // 东移
    document.getElementById('moveEast').addEventListener('click', () => {
        const state = getCurrentCameraState();
        const lat = state.latitude;
        const deltaLon = moveSpeed / (111000 * Math.cos(Cesium.Math.toRadians(lat)));
        moveCamera(deltaLon, 0);
    });

    // 西移
    document.getElementById('moveWest').addEventListener('click', () => {
        const state = getCurrentCameraState();
        const lat = state.latitude;
        const deltaLon = -moveSpeed / (111000 * Math.cos(Cesium.Math.toRadians(lat)));
        moveCamera(deltaLon, 0);
    });

    // 升高
    document.getElementById('moveUp').addEventListener('click', () => {
        moveCamera(0, 0, heightChange);
    });

    // 降低
    document.getElementById('moveDown').addEventListener('click', () => {
        moveCamera(0, 0, -heightChange);
    });

    // 禁用默认的鼠标拖拽旋转，保持固定视角
    viewer.scene.screenSpaceCameraController.enableRotate = false;
    viewer.scene.screenSpaceCameraController.enableTilt = false;

    // 允许缩放
    viewer.scene.screenSpaceCameraController.enableZoom = true;

    // 允许平移（但限制旋转和倾斜）
    viewer.scene.screenSpaceCameraController.enableTranslate = true;

    console.log('看得见的历史 - 第一阶段已加载');
}
