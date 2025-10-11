 const supabaseUrl = "https://mgcbhtnhxyaybpmqmgny.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1nY2JodG5oeHlheWJwbXFtZ255Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODQ0NTgsImV4cCI6MjA3NDQ2MDQ1OH0.45IGnbt4zjlJCHVFApNaJ_13E4Iz0eea-XBrLR0-umg";
const db = supabase.createClient(supabaseUrl, supabaseKey);

const ADMIN_SECRET_CODE = "5871140";

        const SUPABASE_BUCKET = 'car-images';
        const SUPABASE_CAR_TABLE = 'cars';
        const SUPABASE_TYPE_COLUMN = 'type';
        
        let isAdmin = false;
        let allLoadedCars = [];
        let currentCar = null;
        let selectedFiles = [];
        let currentImageIndex = 0;

        const menuToggle = document.getElementById('menu-toggle');
        const sideMenu = document.getElementById('side-menu');
        const carsGrid = document.getElementById('cars-grid');
        const adminCodeInput = document.getElementById('admin-code-input');
        const adminPanelContainer = document.getElementById('admin-panel-container');
        const fileInput = document.getElementById('car-images-file');
        const fileStatus = document.getElementById('file-status');
        const imagesPreview = document.getElementById('images-preview');

        adminPanelContainer.style.display = 'none';

        menuToggle.addEventListener('click', () => {
            sideMenu.classList.toggle('active');
        });

        adminCodeInput.addEventListener('input', () => {
            if (adminCodeInput.value === ADMIN_SECRET_CODE) {
                adminCodeInput.style.display = 'none';
                adminPanelContainer.style.display = 'flex';
                isAdmin = true;
                showNotification('تم فتح لوحة الإدارة بنجاح!', 'success');
                renderCars(allLoadedCars);
            } else if (adminCodeInput.value.length > 0) {
                adminPanelContainer.style.display = 'none';
            }
        });

        fileInput.addEventListener('change', () => {
            selectedFiles = Array.from(fileInput.files);
            if (selectedFiles.length > 0) {
                fileStatus.textContent = `تم اختيار ${selectedFiles.length} صورة`;
                displayImagesPreviews();
            } else {
                fileStatus.textContent = 'لم يتم اختيار أي ملفات';
                imagesPreview.innerHTML = '';
            }
        });

        function displayImagesPreviews() {
            imagesPreview.innerHTML = '';
            selectedFiles.forEach((file, index) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const previewItem = document.createElement('div');
                    previewItem.className = 'preview-item';
                    previewItem.innerHTML = `
                        <img src="${e.target.result}" alt="Preview ${index + 1}">
                        <button class="remove-img" onclick="removeImagePreview(${index})">&times;</button>
                    `;
                    imagesPreview.appendChild(previewItem);
                };
                reader.readAsDataURL(file);
            });
        }

        function removeImagePreview(index) {
            selectedFiles.splice(index, 1);
            const dataTransfer = new DataTransfer();
            selectedFiles.forEach(file => dataTransfer.items.add(file));
            fileInput.files = dataTransfer.files;
            
            if (selectedFiles.length > 0) {
                fileStatus.textContent = `تم اختيار ${selectedFiles.length} صورة`;
                displayImagesPreviews();
            } else {
                fileStatus.textContent = 'لم يتم اختيار أي ملفات';
                imagesPreview.innerHTML = '';
            }
        }

        async function loadCars() {
            carsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: rgba(255,255,255,0.7); font-size: 1.2rem;">جار تحميل السيارات...</p>';
            
            const { data: cars, error } = await db.from(SUPABASE_CAR_TABLE).select("*");

            if (error) {
                console.error("خطأ في جلب السيارات:", error);
                carsGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: #dc2626;">عذراً، حدث خطأ: ${error.message}.</p>`;
                return;
            }

            allLoadedCars = cars;
            renderCars(cars);
        }

        function renderCars(cars) {
            carsGrid.innerHTML = '';
            if (cars.length === 0) {
                carsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: rgba(255,255,255,0.7); font-size: 1.2rem;">لا يوجد سيارات على الموقع الان جرب في وقت لاحق.</p>';
                return;
            }

            const adminIdStyle = `
                color: #daa520; font-weight: bold; margin-top: 10px; 
                background: rgba(218,165,32,0.15); padding: 6px 10px; 
                border-radius: 8px; border: 1px solid rgba(218,165,32,0.4);
            `;

            cars.forEach(car => {
                const carElement = document.createElement('div');
                carElement.className = 'cars';
                carElement.dataset.id = car.id;
                carElement.onclick = () => openCarDetails(car);
                
                let images = [];
                try {
                    images = car.images ? JSON.parse(car.images) : [];
                } catch {
                    images = car.image_url ? [car.image_url] : [];
                }

                if (images.length === 0) {
                    images = ['https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&h=400&fit=crop'];
                }

                const indicators = images.length > 1 ? `
                    <div class="image-indicator">
                        ${images.map((_, i) => `<div class="indicator-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></div>`).join('')}
                    </div>
                ` : '';

                const carHTML = `
                    <div class="car-image-container">
                        <img src="${images[0]}" 
                             alt="${car.name || 'سيارة'}"
                             loading="lazy"
                             crossorigin="anonymous"
                             onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&h=400&fit=crop';">
                        ${indicators}
                    </div>
                    <div class="car-details-summary">
                        <h4>${car.name || 'سيارة غير مسماة'} - ${car.model || ''}</h4>
                        <p>${car.description ? car.description.substring(0, 70) + '...' : 'لا يوجد وصف.'}</p>
                        ${isAdmin ? `<div style="${adminIdStyle}">ID: ${car.id}</div>` : ''}
                        <div class="car-price">${car.price ? car.price.toLocaleString() + ' جنيه' : 'السعر غير محدد'}</div>
                    </div>
                `;
                
                carElement.innerHTML = carHTML;
                carsGrid.appendChild(carElement);

                if (images.length > 1) {
                    let currentIndex = 0;
                    const img = carElement.querySelector('.car-image-container img');
                    const dots = carElement.querySelectorAll('.indicator-dot');
                    
                    const changeImage = (index) => {
                        currentIndex = index;
                        img.src = images[index];
                        dots.forEach((dot, i) => {
                            dot.classList.toggle('active', i === index);
                        });
                    };

                    dots.forEach(dot => {
                        dot.addEventListener('click', (e) => {
                            e.stopPropagation();
                            changeImage(parseInt(dot.dataset.index));
                        });
                    });

                    let autoSlide = setInterval(() => {
                        currentIndex = (currentIndex + 1) % images.length;
                        changeImage(currentIndex);
                    }, 3000);

                    carElement.addEventListener('mouseenter', () => clearInterval(autoSlide));
                    carElement.addEventListener('mouseleave', () => {
                        autoSlide = setInterval(() => {
                            currentIndex = (currentIndex + 1) % images.length;
                            changeImage(currentIndex);
                        }, 3000);
                    });
                }
            });
        }

        window.onload = () => loadCars();

        async function uploadFileAndGetURL(file) {
            const fileExtension = file.name.split('.').pop().toLowerCase();
            const uniqueId = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
            const fileName = `${uniqueId}.${fileExtension}`;

            try {
                const { data: uploadData, error: uploadError } = await db.storage
                    .from(SUPABASE_BUCKET)
                    .upload(fileName, file, {
                        cacheControl: '3600',
                        upsert: false,
                        contentType: file.type
                    });

                if (uploadError) throw new Error(uploadError.message);

                const { data: publicUrlData } = db.storage
                    .from(SUPABASE_BUCKET)
                    .getPublicUrl(fileName);

                if (!publicUrlData || !publicUrlData.publicUrl) {
                    throw new Error("فشل في الحصول على الرابط العام بعد الرفع.");
                }

                return publicUrlData.publicUrl;
                
            } catch (e) {
                throw new Error(`فشل الرفع: ${e.message}`);
            }
        }

        async function addCar() {
            if (!isAdmin) return showNotification('يجب عليك تفعيل وضع الإدارة أولاً.', 'error');
            
            let imageUrls = [];
            
            if (selectedFiles.length > 0) {
                try {
                    showNotification(`جار رفع ${selectedFiles.length} صورة، يرجى الانتظار...`, 'info');
                    
                    for (let file of selectedFiles) {
                        const url = await uploadFileAndGetURL(file);
                        imageUrls.push(url);
                    }
                    
                    showNotification('تم رفع جميع الصور بنجاح.', 'success');
                } catch (e) {
                    showNotification(`خطأ في رفع الصور: ${e.message}`, 'error');
                    return;
                }
            } else {
                imageUrls = ['https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&h=400&fit=crop'];
            }

            const carData = {
                name: document.getElementById('car-name').value,
                [SUPABASE_TYPE_COLUMN]: document.getElementById('car-type').value,
                model: document.getElementById('car-model').value,
                description: document.getElementById('car-description').value,
                engine_type: document.getElementById('car-engine-type').value,
                transmission: document.getElementById('car-transmission').value,
                exterior_color: document.getElementById('car-exterior-color').value,
                condition: document.getElementById('car-condition').value,
                mileage_km: parseInt(document.getElementById('car-mileage').value) || 0,
                price: parseInt(document.getElementById('car-price').value) || 0,
                images: JSON.stringify(imageUrls),
                image_url: imageUrls[0],
                currency: 'L.E',
            };

            if (!carData.name || !carData.price || !carData[SUPABASE_TYPE_COLUMN]) {
                return showNotification('الاسم، النوع، والسعر مطلوبون لإضافة السيارة.', 'error');
            }
            
            const { error } = await db.from(SUPABASE_CAR_TABLE).insert([carData]);

            if (error) {
                showNotification(`خطأ في الإضافة: ${error.message}`, 'error');
            } else {
                showNotification('تمت إضافة السيارة بنجاح!', 'success');
                loadCars();
                document.querySelectorAll('.admin-form input:not([type="file"]), .admin-form textarea, .admin-form select').forEach(el => el.value = el.defaultValue || '');
                fileInput.value = '';
                selectedFiles = [];
                fileStatus.textContent = 'لم يتم اختيار أي ملفات';
                imagesPreview.innerHTML = '';
            }
        }

        async function deleteCar() {
            if (!isAdmin) return showNotification('يجب عليك تفعيل وضع الإدارة أولاً.', 'error');

            const carIdToDelete = document.getElementById('car-delete-id').value;
            if (!carIdToDelete) return showNotification('الرجاء إدخال ID السيارة للإزالة.', 'error');

            const { error } = await db.from(SUPABASE_CAR_TABLE).delete().eq('id', carIdToDelete);

            if (error) {
                showNotification(`خطأ في الحذف: ${error.message}`, 'error');
            } else {
                showNotification(`تم حذف السيارة ذات ID: ${carIdToDelete} بنجاح!`, 'success');
                loadCars();
                document.getElementById('car-delete-id').value = '';
            }
        }

        function showNotification(message, type = 'info', duration = 4000) {
            const notification = document.createElement('div');
            notification.textContent = message;
            notification.className = 'notification';

            if (type === 'success') {
                notification.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
            } else if (type === 'error') {
                notification.style.background = 'linear-gradient(135deg, #dc2626, #ef4444)';
            } else if (type === 'warning') {
                notification.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
            } else {
                notification.style.background = 'linear-gradient(135deg, #daa520, #ffd700)';
            }

            document.body.appendChild(notification);

            setTimeout(() => notification.remove(), duration);
        }

        function openCarDetails(car) {
            currentCar = car;
            currentImageIndex = 0;
            
            let images = [];
            try {
                images = car.images ? JSON.parse(car.images) : [];
            } catch {
                images = car.image_url ? [car.image_url] : [];
            }

            if (images.length === 0) {
                images = ['https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&h=400&fit=crop'];
            }

            const galleryHTML = `
                <div class="modal-gallery">
                    <div class="main-image">
                        <img id="modal-main-img" src="${images[0]}" alt="${car.name}">
                        ${images.length > 1 ? `
                            <div class="image-nav prev" onclick="changeModalImage(-1)">❮</div>
                            <div class="image-nav next" onclick="changeModalImage(1)">❯</div>
                        ` : ''}
                    </div>
                    ${images.length > 1 ? `
                        <div class="thumbnails" id="modal-thumbnails">
                            ${images.map((img, i) => `
                                <div class="thumbnail ${i === 0 ? 'active' : ''}" onclick="setModalImage(${i})">
                                    <img src="${img}" alt="صورة ${i + 1}">
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `;

            window.currentImages = images;

            document.getElementById('car-info-display').innerHTML = `
                ${galleryHTML}
                <div class="car-info-section">
                    <h2>${car.name || 'سيارة'} - ${car.model || ''}</h2>
                    
                    <div class="car-specs">
                        <div class="spec-item">
                            <span class="spec-label">السعر:</span>
                            <span class="spec-value">${car.price ? car.price.toLocaleString() + ' جنيه' : 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">النوع:</span>
                            <span class="spec-value">${car[SUPABASE_TYPE_COLUMN] || 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">الموديل:</span>
                            <span class="spec-value">${car.model || 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">الحالة:</span>
                            <span class="spec-value">${car.condition || 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">الكيلومترات:</span>
                            <span class="spec-value">${car.mileage_km ? car.mileage_km.toLocaleString() : '0'} كم</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">لون السيارة:</span>
                            <span class="spec-value">${car.exterior_color || 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">نوع المحرك:</span>
                            <span class="spec-value">${car.engine_type || 'غير محدد'}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">ناقل الحركة:</span>
                            <span class="spec-value">${car.transmission || 'غير محدد'}</span>
                        </div>
                    </div>

                    <div class="car-description">
                        <h3>الوصف التفصيلي:</h3>
                        <p>${car.description || 'لا يوجد وصف مفصل لهذه السيارة.'}</p>
                    </div>
                </div>
            `;
            
            document.getElementById('car-details-modal').style.display = 'flex';
        }

        function setModalImage(index) {
            currentImageIndex = index;
            const mainImg = document.getElementById('modal-main-img');
            mainImg.src = window.currentImages[index];
            
            document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
                thumb.classList.toggle('active', i === index);
            });
        }

        function changeModalImage(direction) {
            const totalImages = window.currentImages.length;
            currentImageIndex = (currentImageIndex + direction + totalImages) % totalImages;
            setModalImage(currentImageIndex);
        }

        function closeCarDetails() {
            document.getElementById('car-details-modal').style.display = 'none';
            currentCar = null;
            currentImageIndex = 0;
        }

        document.addEventListener('keydown', (e) => {
            if (document.getElementById('car-details-modal').style.display === 'flex') {
                if (e.key === 'ArrowLeft') changeModalImage(1);
                if (e.key === 'ArrowRight') changeModalImage(-1);
                if (e.key === 'Escape') closeCarDetails();
            }
        });