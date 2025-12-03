// 获取DOM元素
const video = document.getElementById('video');
const captureBtn = document.getElementById('captureBtn');
const photoWall = document.getElementById('photoWall');
const filmCounter = document.querySelector('.film-counter');

let photoContainer = null;
let remainingPhotos = 10;

// 初始化摄像头
async function initCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false
        });
        video.srcObject = stream;
    } catch (error) {
        console.error('无法访问摄像头:', error);
        alert('无法访问摄像头，请检查权限设置');
    }
}

// 创建闪光灯效果
function createFlash() {
    const flash = document.createElement('div');
    flash.className = 'flash-animation';
    document.body.appendChild(flash);
    
    setTimeout(() => {
        document.body.removeChild(flash);
    }, 200);
}

// 添加复古滤镜效果
function applyVintageFilter(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // 复古色调滤镜
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // 暖色调效果
        data[i] = Math.min(255, r * 1.2 + g * 0.3 + b * 0.2);
        data[i + 1] = Math.min(255, r * 0.3 + g * 1.1 + b * 0.2);
        data[i + 2] = Math.min(255, r * 0.2 + g * 0.3 + b * 1.0);
        
        // 轻微颗粒感
        const grain = (Math.random() - 0.5) * 30;
        data[i] = Math.max(0, Math.min(255, data[i] + grain));
        data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + grain));
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + grain));
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // 添加暗角效果
    const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) / 2
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    return canvas;
}

// 拍照功能
function capturePhoto() {
    if (remainingPhotos <= 0) {
        alert('胶片已用完！');
        return;
    }
    
    // 创建闪光灯效果
    createFlash();
    
    // 创建Canvas捕获视频帧
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    // 裁剪为拍立得比例（4:3）
    const cropWidth = Math.min(canvas.width, canvas.height * 4 / 3);
    const cropHeight = Math.min(canvas.height, canvas.width * 3 / 4);
    const x = (canvas.width - cropWidth) / 2;
    const y = (canvas.height - cropHeight) / 2;
    
    ctx.drawImage(video, x, y, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
    
    // 应用复古滤镜
    applyVintageFilter(canvas);
    
    // 创建拍立得照片元素
    createPolaroidPhoto(canvas.toDataURL('image/png'));
    
    // 更新胶片计数器
    remainingPhotos--;
    filmCounter.textContent = remainingPhotos;
    
    // 更换胶片提示
    if (remainingPhotos === 0) {
        setTimeout(() => {
            alert('胶片已用完，请更换新胶片！');
        }, 1000);
    }
}

// 创建拍立得照片元素
function createPolaroidPhoto(imageDataUrl) {
    if (!photoContainer) {
        photoContainer = document.createElement('div');
        photoContainer.className = 'photo-container';
        photoWall.appendChild(photoContainer);
    }
    
    const polaroid = document.createElement('div');
    polaroid.className = 'polaroid-photo';
    polaroid.draggable = true;
    
    const img = document.createElement('img');
    img.src = imageDataUrl;
    
    const caption = document.createElement('div');
    caption.className = 'photo-caption';
    const now = new Date();
    caption.textContent = now.toLocaleString('zh-CN');
    
    polaroid.appendChild(img);
    polaroid.appendChild(caption);
    photoContainer.appendChild(polaroid);
    
    // 添加拖拽功能
    setupDragAndDrop(polaroid);
    
    // 滚动到最新照片
    polaroid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 设置拖拽功能
function setupDragAndDrop(element) {
    element.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', element.id);
        element.style.opacity = '0.5';
    });
    
    element.addEventListener('dragend', (e) => {
        element.style.opacity = '1';
    });
    
    element.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    element.addEventListener('drop', (e) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        const draggedElement = document.getElementById(draggedId);
        
        if (draggedElement && draggedElement !== element) {
            const parent = photoContainer;
            const children = Array.from(parent.children);
            const draggedIndex = children.indexOf(draggedElement);
            const dropIndex = children.indexOf(element);
            
            if (draggedIndex < dropIndex) {
                parent.insertBefore(draggedElement, element.nextSibling);
            } else {
                parent.insertBefore(draggedElement, element);
            }
        }
    });
    
    // 设置随机ID
    element.id = `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 初始化应用
function initApp() {
    initCamera();
    captureBtn.addEventListener('click', capturePhoto);
    
    // 键盘快捷键：空格键拍照
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            capturePhoto();
        }
    });
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initApp);
