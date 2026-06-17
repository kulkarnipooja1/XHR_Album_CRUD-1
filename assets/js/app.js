const cl = console.log;

const spinner = document.getElementById('spinner');
const albumForm = document.getElementById('albumForm');
const tbody = document.getElementById('tbody');
const titleControl = document.getElementById('title');
const userIdControl = document.getElementById('userId');
const albumContainer = document.getElementById('albumContainer');

const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const ALBUM_URL = `${BASE_URL}/albums`;

let albumArr = [];


function onSpinner(){
    spinner.classList.remove('d-none');
}

function offSpinner(){
    spinner.classList.add('d-none');
}

function snackbar(msg, icon){

    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton: false
    });
}


// GET ALBUMS
function fetchAlbums(){
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('GET', ALBUM_URL, true);
    xhr.send();
    xhr.onload = function () {
        offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            albumArr = JSON.parse(xhr.responseText);
            createAlbumList(albumArr.slice(0, 20).reverse());
           // snackbar('Albums Loaded Successfully','success');
        }
    };
}
fetchAlbums();


// CREATE TABLE
function createAlbumList(arr){

    let result = '';
    arr.forEach((album, i) =>{

        result += `
            <tr id="${album.id}">
                <td>${arr.length - i}</td>
                <td>${album.userId}</td>
                <td>${album.title}</td>

                <td>
                    <i onclick="onEdit(this)"
                        class="fa-regular fa-pen-to-square fa-sm text-primary">
                    </i>
                </td>

                <td>
                    <i onclick="onRemove(this)"
                        class="fa-solid fa-trash fa-sm text-danger">
                    </i>
                </td>
            </tr>`;
    });
    tbody.innerHTML = result;
}


// ADD ALBUM
function onSubmitHandler(e){
    e.preventDefault();

    let newAlbum = {
        userId: userIdControl.value,
        title: titleControl.value
    };
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('POST', ALBUM_URL, true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(newAlbum));
    xhr.onload = function (){
       offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            let res = JSON.parse(xhr.responseText);
            createNewAlbum(newAlbum,res);
            snackbar(`Album ID ${res.id} Added Successfully`,'success');
        }
    };
}


// ADD NEW ROW
function createNewAlbum(album, res){

    let tr = document.createElement('tr');
    tr.id = res.id;

    tr.innerHTML = `
        <td>${albumArr.length + 1}</td>
        <td>${album.userId}</td>
        <td>${album.title}</td>

        <td>
            <i onclick="onEdit(this)"
                class="fa-regular fa-pen-to-square fa-sm text-primary">
            </i>
        </td>

        <td>
            <i onclick="onRemove(this)"
                class="fa-solid fa-trash fa-sm text-danger">
            </i>
        </td>
    `;

    tbody.prepend(tr);
    albumForm.reset();
}


// EDIT
function onEdit(ele){

    let editId = ele.closest('tr').id;
    localStorage.setItem('editId', editId);
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('GET',`${ALBUM_URL}/${editId}`,true);
    xhr.send();
    xhr.onload = function (){

        offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            let album = JSON.parse(xhr.responseText);
            titleControl.value = album.title;
            userIdControl.value = album.userId;

            addBtn.classList.add('d-none');
            updateBtn.classList.remove('d-none');

            albumForm.scrollIntoView({
                behavior: 'smooth'
            });
           // snackbar('Edit Mode Enabled','info');
        }
    };
}


// UPDATE
function onUpdateHandler(){

    let updateId = localStorage.getItem('editId');

    let updateObj = {
        id: updateId,
        userId: userIdControl.value,
        title: titleControl.value
    };
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH',`${ALBUM_URL}/${updateId}`,true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(updateObj));
    xhr.onload = function (){
        offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            let tr = document.getElementById(updateId);
            tr.children[1].innerText = updateObj.userId;
            tr.children[2].innerText = updateObj.title;
            albumForm.reset();

            addBtn.classList.remove('d-none');
            updateBtn.classList.add('d-none');

            tr.scrollIntoView({
                behavior: 'smooth',
				block: 'center'
				});
            snackbar(`Album ID ${updateId} Updated Successfully`,'success');
        }
    };
}


// DELETE
function onRemove(ele){

    let removeId = ele.closest('tr').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Delete this Album?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText:
            'Yes Delete'
    })
    .then((result) =>{

        if (result.isConfirmed){
            onSpinner();

            let xhr = new XMLHttpRequest();
            xhr.open('DELETE',`${ALBUM_URL}/${removeId}`,true);
            xhr.send();
            xhr.onload = function (){
                offSpinner();

                if (xhr.status >= 200 && xhr.status < 300){
                    ele.closest('tr').remove();
                    snackbar(`Album ID ${removeId} Deleted Successfully`,'success');
                }
            };
        }
    });
}

// EVENTS
albumForm.addEventListener('submit', onSubmitHandler);
updateBtn.addEventListener('click',onUpdateHandler);

