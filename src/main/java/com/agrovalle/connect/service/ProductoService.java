package com.agrovalle.connect.service;

import com.agrovalle.connect.dto.ProductoPublicacionRequest;
import com.agrovalle.connect.dto.ProductoPublicacionResponse;
import com.agrovalle.connect.exception.AgricultorNoEncontradoException;
import com.agrovalle.connect.exception.FechaCosechaInvalidaException;
import com.agrovalle.connect.model.Agricultor;
import com.agrovalle.connect.model.Producto;
import com.agrovalle.connect.repository.AgricultorRepository;
import com.agrovalle.connect.repository.ProductoRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Lógica de negocio para la publicación de productos.
 */
@Service
public class ProductoService {

  private final ProductoRepository productoRepository;

  private final AgricultorRepository agricultorRepository;

  public ProductoService(ProductoRepository productoRepository,
      AgricultorRepository agricultorRepository) {
    this.productoRepository = productoRepository;
    this.agricultorRepository = agricultorRepository;
  }

  /**
   * Busca productos disponibles. Si se envían municipio y categoría usa la consulta
   * exacta; si falta alguno, filtra solo por el que llegue (o devuelve todos).
   */
  public List<Producto> buscarDisponiblesPorMunicipioYCategoria(
      String municipio, String categoria) {
    boolean sinMunicipio = municipio == null || municipio.isBlank();
    boolean sinCategoria = categoria == null || categoria.isBlank();
    if (!sinMunicipio && !sinCategoria) {
      return productoRepository.findByAgricultorMunicipioAndCategoria(municipio.trim(), categoria.trim())
          .stream()
          .filter(producto -> producto.getCantidad() > 0)
          .toList();
    }
    return productoRepository.findAll()
        .stream()
        .filter(producto -> producto.getCantidad() > 0)
        .filter(producto -> sinMunicipio
            || producto.getAgricultor().getMunicipio().equalsIgnoreCase(municipio.trim()))
        .filter(producto -> sinCategoria
            || producto.getCategoria().equalsIgnoreCase(categoria.trim()))
        .toList();
  }

  /**
   * Publica un producto a nombre del agricultor asociado al usuario
   * autenticado, validando que exista un perfil de agricultor para ese
   * usuario y que la fecha de cosecha no sea anterior a hoy.
   */
  public ProductoPublicacionResponse publicar(ProductoPublicacionRequest request, Long usuarioId) {
    Agricultor agricultor = agricultorRepository.findByUsuarioId(usuarioId)
        .orElseThrow(() -> new AgricultorNoEncontradoException(usuarioId));

    if (request.fechaCosecha().isBefore(LocalDate.now())) {
      throw new FechaCosechaInvalidaException(request.fechaCosecha());
    }

    Producto producto = new Producto(
        request.nombre(),
        request.categoria(),
        request.cantidad(),
        request.unidadMedida(),
        request.precio(),
        request.fechaCosecha(),
        agricultor);

    Producto guardado = productoRepository.save(producto);

    return new ProductoPublicacionResponse(
        guardado.getId(),
        guardado.getNombre(),
        guardado.getCategoria(),
        guardado.getCantidad(),
        guardado.getUnidadMedida(),
        guardado.getPrecio(),
        guardado.getFechaCosecha(),
        guardado.getAgricultor().getId(),
        "Producto publicado correctamente");
  }
}
