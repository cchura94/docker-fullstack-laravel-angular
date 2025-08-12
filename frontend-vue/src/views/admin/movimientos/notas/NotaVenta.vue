<template>
  <div class="container mx-auto p-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="p-4 rounded shadow-md col-span-2">


        <DataTable
                ref="dt"
                :value="products"
                lazy
                :loading="cargando"
                :totalRecords="totalRecords"
                dataKey="id"
                :paginator="true"
                :rows="5"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[5, 10, 25]"
                currentPageReportTemplate="Mostrando {first} al {last} de {totalRecords} productos"
                @page="onPage($event)"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">Productos</h4>

                        <Select v-model="sucursal_id" :options="sucursales" optionLabel="nombre" option-value="id" placeholder="Sucursal" class="w-full md:w-36" @change="funObtenerAlmacenes()" />
                        <Select v-model="almacen_id" :options="almacenes" optionLabel="nombre" option-value="id" placeholder="Almacen" class="w-full md:w-36" @change="obtenerListaProducto()" />
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search" />
                            </InputIcon>
                            <InputText placeholder="Buscar..." v-model="buscar" @keypress.enter="obtenerListaProducto()" />
                        </IconField>
                    </div>
                </template>

                <Column field="id" header="ID" sortable style="min-width: 1rem"></Column>
                <Column field="nombre" header="Nombre Producto" sortable style="min-width: 4rem"></Column>
                <Column header="Imagen">
                    <template #body="slotProps">
                        <Image :src="`${BASE_URL}/${slotProps.data.imagen_url}`" v-if="slotProps.data.imagen_url" alt="Image" width="250" preview class="rounded" style="width: 64px" />
                    </template>
                </Column>
                <Column field="precio_venta_actual" header="Precio" sortable style="min-width: 2rem">
                    <template #body="slotProps">
                        {{ formatCurrency(slotProps.data.precio_venta_actual) }}
                    </template>
                </Column>
                <Column header="Stock">
                  <template #body="slotProps">
                    {{ obtenerStockTotal(slotProps.data.almacens) }}
                  </template>
                </Column>
                
                <Column field="categoria.nombre" header="Categoria" sortable style="min-width: 3rem"></Column>
                
                <Column :exportable="false" style="min-width: 1rem">
                    <template #body="slotProps">
                        <Button icon="pi pi-plus" rounded class="mr-2" @click="addCarrito(slotProps.data)" :disabled="obtenerStockTotal(slotProps.data.almacens)<=0" />
                    </template>
                </Column>
            </DataTable>

      </div>
      <div class="p-4 rounded shadow-md col-span-1">
        <div class="mb-6">
          <h2 class="text-xl font-semibold mb-4">Carrito</h2>
          <DataTable :value="carrito">
            <Column field="nombre" header="NOM"></Column>
            <Column field="precio" header="Precio"></Column>
            <Column field="cantidad" header="Cant."></Column>
            <Column :exportable="false" style="min-width: 1rem">
                <template #body="slotProps">
                    <Button icon="pi pi-times" rounded class="mr-2" @click="eliminarCarrito(slotProps.data)" />
                </template>
            </Column>
        </DataTable>
        </div>
        <div class="mb-6">
          <h2 class="text-xl font-semibold mb-4">Cliente</h2>
          <InputText placeholder="Buscar Cliente..." v-model="buscar_cliente" @keypress.enter="obtenerClientes()" />

          <DataTable :value="clientes" v-if="!cliente_seleccionado.id">
            <Column field="razon_social" header="R.S."></Column>
            <Column field="ci_nit_ruc_rut" header="Id"></Column>
            <Column field="tipo" header="Tipo P."></Column>
            <Column :exportable="false" style="min-width: 1rem">
                <template #body="slotProps">
                    <Button icon="pi pi-plus" rounded class="mr-2" @click="seleccionarCliente(slotProps.data)" />
                </template>
            </Column>
          </DataTable>
          <div v-else>
            <h5>TIPO: {{ cliente_seleccionado.tipo }}</h5>
            <h5>CLIENTE: {{ cliente_seleccionado.razon_social }}</h5>
            <h5>DI: {{ cliente_seleccionado.ci_nit_ruc_rut }}</h5>
          </div>
        </div>
        <div class="mb-6">
          <Button label="Registrar Venta" @click="guardarVenta()"/>

        </div>
      </div>
    </div>
  </div>
  {{carrito}}
 
</template>

<script setup>
import { onMounted, ref } from 'vue';
import productoService from '../../../../services/producto.service';
import sucursalService from '../../../../services/sucursal.service';

import { BASE_URL } from '../../../../lib/axios';
import almacenService from '../../../../services/almacen.service';
import clienteService from '../../../../services/cliente.service';
import notaService from '../../../../services/nota.service';
import Swal from 'sweetalert2';


const products = ref([]);
const cargando = ref(false);
const totalRecords = ref(0);

const sucursales = ref([]);
    const almacenes = ref([]);

 const sucursal_id = ref(-1);
    const almacen_id = ref(null);
const lazyParams = ref({})
const buscar = ref("")
const carrito = ref([])
const clientes = ref([]);
const buscar_cliente = ref("");
const cliente_seleccionado = ref("");

onMounted(() => {
        obtenerListaProducto();
        obtenerSucursales();
        // obtenerClientes();


        lazyParams.value = {
            first: 0,
            rows: 10
        }
    });

async function obtenerListaProducto(){
        cargando.value = true
        // const page = lazyParams.value.page?lazyParams.value.page:1;

        const {data} = await productoService.getProductos(almacen_id.value, lazyParams.value.page + 1, lazyParams.value.rows, buscar.value );
        products.value = data.data;
        console.log(products.value)
        totalRecords.value = data.total;

        cargando.value = false
    }

    async function obtenerSucursales(){
        const {data} = await sucursalService.getSucursales();
        sucursales.value = data;
    }

    async function obtenerClientes(){
      try {
        cliente_seleccionado.value = {};
        const {data} = await clienteService.getClientes(1, 10, buscar_cliente.value);
        clientes.value = data.data;
      } catch (error) {
        
      }
    }

    async function funObtenerAlmacenes(){
        products.value = [];
        const {data} = await almacenService.getAlmacenes(sucursal_id.value);
        almacenes.value = data;
    }

    const formatCurrency = (value) => {
        if(value)
            return value.toLocaleString('en-US', {style: 'currency', currency: 'USD'});
        return;
    };

    const guardarVenta = async () => {

      // movimientos
      let movimientos = []
      carrito.value.forEach(prod => {
        movimientos.push({
          producto_id: prod.id,
          almacen_id: almacen_id.value,
          cantidad: prod.cantidad,
          tipo_movimiento: 'salida',
          precio_unitario_compra: 0,
          precio_unitario_venta: prod.precio,
          total_linea: prod.cantidad * prod.precio,
          observaciones: ""
        });
      })
      
      // nota
      const nota = {
        codigo_nota: "COD-"+Date.now(),
        // fecha_emision: "",
        tipo_nota: "venta",
        entidad_comercial_id: cliente_seleccionado.value.id,
        subtotal: 0,
        total_calculado: 0,
        estado_nota: "EN PROCESO",
        observaciones: "NINUNA",
        movimientos: movimientos
      }

      console.log(nota);

      try {
        const {data} = await notaService.guardarNota(nota);
        // alert("Nota Registrada Correctamente")
        cliente_seleccionado.value = {};
        carrito.value = [];
        obtenerListaProducto();

        Swal.fire({
          title: "Venta registrada!",
          text: "click para continuar!",
          icon: "success"
        });
        
      } catch (error) {
        alert("Error");
      }
      
    }

    const onPage = (event) => {
        console.log(event);
        lazyParams.value = event;
        obtenerListaProducto()
    }

    const addCarrito = (prod) => {

      const data_producto = {id: prod.id, nombre: prod.nombre, precio: prod.precio_venta_actual, cantidad: 1}
      let producto_existente = carrito.value.find(item => item.id === prod.id);
      let maximo_stock = obtenerStockTotal(prod.almacens);

      if(producto_existente){
        if(producto_existente.cantidad < maximo_stock){
          producto_existente.cantidad++;
        }else{
          alert("Maximo permitido "+maximo_stock);
        }
      }else{
        if(maximo_stock > 0){
          carrito.value.push(data_producto);
        }
      }
      
    }

    const seleccionarCliente = (clie) => {
      cliente_seleccionado.value = clie;
    }

    const eliminarCarrito = (prod) => {
      const posicion = carrito.value.findIndex(item => item.id === prod.id);
      if(posicion !== -1){
        carrito.value.splice(posicion, 1);
      }
    }
    const obtenerStockTotal = (alamcenes) => {
      if(!almacenes || !Array.isArray(alamcenes)) return 0;
      
      return alamcenes.reduce((total, almacen) => {
        return total + (almacen.pivot?.cantidad_actual || 0);
      }, 0); 
    }

</script>