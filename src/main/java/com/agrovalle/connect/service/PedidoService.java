package com.agrovalle.connect.service;

import com.agrovalle.connect.dto.CancelacionResponse;
import com.agrovalle.connect.dto.PedidoAgricultorResponse;
import com.agrovalle.connect.model.enums.EstadoPedido;
import com.agrovalle.connect.repository.AgricultorRepository;
import org.springframework.context.annotation.Lazy;
import com.agrovalle.connect.dto.DetallePedidoResponse;
import com.agrovalle.connect.dto.DetallePedidoRequest;
import com.agrovalle.connect.dto.PedidoRequest;
import com.agrovalle.connect.dto.PedidoResponse;
import com.agrovalle.connect.dto.SeguimientoResponse;
import com.agrovalle.connect.exception.RecursoNoEncontradoException;
import com.agrovalle.connect.exception.PedidoInvalidoException;
import com.agrovalle.connect.model.Agricultor;
import com.agrovalle.connect.model.Comprador;
import com.agrovalle.connect.model.DetallePedido;
import com.agrovalle.connect.model.Pedido;
import com.agrovalle.connect.model.Producto;
import com.agrovalle.connect.repository.CompradorRepository;
import com.agrovalle.connect.repository.DetallePedidoRepository;
import com.agrovalle.connect.repository.PedidoRepository;
import com.agrovalle.connect.repository.ProductoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lógica de negocio de los pedidos: valida el carrito, calcula el total y
 * crea el pedido con sus detalles en estado PENDIENTE.
 */
@Service
public class PedidoService {

  private final PedidoRepository pedidoRepository;

  private final DetallePedidoRepository detallePedidoRepository;

  private final ProductoRepository productoRepository;

  private final CompradorRepository compradorRepository;

  private final AgricultorRepository agricultorRepository;

  private final PagoService pagoService;

  /**
   * PagoService va con @Lazy porque a su vez depende de PedidoService.
   */
  public PedidoService(PedidoRepository pedidoRepository,
      DetallePedidoRepository detallePedidoRepository, ProductoRepository productoRepository,
      CompradorRepository compradorRepository, AgricultorRepository agricultorRepository,
      @Lazy PagoService pagoService) {
    this.pedidoRepository = pedidoRepository;
    this.detallePedidoRepository = detallePedidoRepository;
    this.productoRepository = productoRepository;
    this.compradorRepository = compradorRepository;
    this.agricultorRepository = agricultorRepository;
    this.pagoService = pagoService;
  }

  /**
   * Crea un pedido para el comprador autenticado. Valida que cada producto
   * exista, que haya cantidad disponible y que todos sean del mismo agricultor.
   */
  @Transactional
  public PedidoResponse crear(PedidoRequest request, Long usuarioId) {
    Comprador comprador = compradorRepository.findByUsuarioId(usuarioId)
        .orElseThrow(() -> new RecursoNoEncontradoException(
            "El usuario autenticado no tiene perfil de comprador"));

    Map<Producto, Integer> lineas = validarProductos(consolidarCarrito(request));
    Agricultor agricultor = obtenerAgricultorUnico(lineas);

    Pedido pedido = pedidoRepository.save(
        new Pedido(comprador, agricultor, request.direccionEntrega()));
    List<DetallePedido> detalles = guardarDetalles(pedido, lineas);

    return construirRespuesta(pedido, detalles);
  }

  /**
   * Si un producto viene repetido en el carrito, se suman sus cantidades.
   */
  private Map<Long, Integer> consolidarCarrito(PedidoRequest request) {
    Map<Long, Integer> cantidades = new LinkedHashMap<>();
    for (DetallePedidoRequest item : request.items()) {
      cantidades.merge(item.productoId(), item.cantidad(), Integer::sum);
    }
    return cantidades;
  }

  private Map<Producto, Integer> validarProductos(Map<Long, Integer> cantidades) {
    Map<Producto, Integer> lineas = new LinkedHashMap<>();
    for (Map.Entry<Long, Integer> entrada : cantidades.entrySet()) {
      Producto producto = productoRepository.findById(entrada.getKey())
          .orElseThrow(() -> new RecursoNoEncontradoException(
              "No existe el producto con id " + entrada.getKey()));
      if (entrada.getValue() > producto.getCantidad()) {
        throw new PedidoInvalidoException("Cantidad insuficiente de "
            + producto.getNombre() + ": disponible " + producto.getCantidad());
      }
      lineas.put(producto, entrada.getValue());
    }
    return lineas;
  }

  private Agricultor obtenerAgricultorUnico(Map<Producto, Integer> lineas) {
    Set<Long> agricultores = lineas.keySet().stream()
        .map(producto -> producto.getAgricultor().getId())
        .collect(Collectors.toSet());
    if (agricultores.size() > 1) {
      throw new PedidoInvalidoException(
          "Todos los productos del pedido deben ser del mismo agricultor");
    }
    return lineas.keySet().iterator().next().getAgricultor();
  }

  private List<DetallePedido> guardarDetalles(Pedido pedido, Map<Producto, Integer> lineas) {
    List<DetallePedido> detalles = new ArrayList<>();
    for (Map.Entry<Producto, Integer> linea : lineas.entrySet()) {
      BigDecimal precio = linea.getKey().getPrecio().setScale(2, RoundingMode.HALF_UP);
      detalles.add(new DetallePedido(pedido, linea.getKey(), linea.getValue(), precio));
    }
    detallePedidoRepository.saveAll(detalles);
    return detalles;
  }

  /**
   * Calcula el total de un pedido como la suma de cantidad x precio unitario.
   */
  @Transactional(readOnly = true)
  public BigDecimal calcularTotal(Long pedidoId) {
    return total(detallePedidoRepository.findByPedidoId(pedidoId));
  }

  /**
   * Obtiene un pedido solo si pertenece al comprador autenticado. Si no existe
   * o es de otro comprador responde igual (404) para no revelar su existencia.
   */
  @Transactional(readOnly = true)
  public Pedido obtenerPedidoDelComprador(Long pedidoId, Long usuarioId) {
    Pedido pedido = pedidoRepository.findById(pedidoId)
        .orElseThrow(() -> new RecursoNoEncontradoException(
            "No existe el pedido con id " + pedidoId));
    if (!pedido.getComprador().getUsuario().getId().equals(usuarioId)) {
      throw new RecursoNoEncontradoException("No existe el pedido con id " + pedidoId);
    }
    return pedido;
  }

  /**
   * Cancela un pedido del comprador autenticado. Solo se puede cancelar en
   * estado PENDIENTE o CONFIRMADO (aún no despachado). Guarda el motivo y
   * reembolsa el pago si ya estaba completado.
   */
  @Transactional
  public CancelacionResponse cancelar(Long pedidoId, String motivo, Long usuarioId) {
    Pedido pedido = obtenerPedidoDelComprador(pedidoId, usuarioId);
    if (pedido.getEstado() != EstadoPedido.PENDIENTE
        && pedido.getEstado() != EstadoPedido.CONFIRMADO) {
      throw new PedidoInvalidoException(
          "El pedido no se puede cancelar en estado " + pedido.getEstado());
    }

    pedido.setEstado(EstadoPedido.CANCELADO);
    pedido.setMotivoCancelacion(motivo.trim());
    pedidoRepository.save(pedido);

    boolean reembolsado = pagoService.reembolsar(pedidoId);
    String mensaje = reembolsado
        ? "Pedido cancelado, el pago fue reembolsado"
        : "Pedido cancelado, no había pagos que reembolsar";
    return new CancelacionResponse(
        pedido.getId(), pedido.getEstado(), pedido.getMotivoCancelacion(),
        reembolsado, mensaje);
  }

  /**
   * Lista los pedidos del agricultor autenticado, incluyendo el estado y el
   * motivo de cancelación para que vea los pedidos cancelados.
   */
  @Transactional(readOnly = true)
  public List<PedidoAgricultorResponse> listarDelAgricultor(Long usuarioId) {
    Agricultor agricultor = agricultorRepository.findByUsuarioId(usuarioId)
        .orElseThrow(() -> new RecursoNoEncontradoException(
            "El usuario autenticado no tiene perfil de agricultor"));
    return pedidoRepository.findByAgricultorIdOrderByFechaCreacionDesc(agricultor.getId())
        .stream()
        .map(p -> new PedidoAgricultorResponse(
            p.getId(), p.getEstado(), p.getDireccionEntrega(),
            p.getFechaCreacion(), p.getMotivoCancelacion()))
        .toList();
  }

  /**
   * Devuelve el seguimiento de un pedido del comprador autenticado: el estado
   * actual y la fecha estimada de llegada, cuando exista. Responde 404 si el
   * pedido no existe o es de otro comprador.
   */
  @Transactional(readOnly = true)
  public SeguimientoResponse consultarSeguimiento(Long pedidoId, Long usuarioId) {
    Pedido pedido = obtenerPedidoDelComprador(pedidoId, usuarioId);
    return new SeguimientoResponse(
        pedido.getId(),
        pedido.getEstado(),
        pedido.getFechaCreacion(),
        pedido.getFechaEstimadaLlegada(),
        pedido.getFechaEntrega(),
        mensajeDeSeguimiento(pedido));
  }

  private String mensajeDeSeguimiento(Pedido pedido) {
    String mensaje = switch (pedido.getEstado()) {
      case PENDIENTE -> "Pedido pendiente de pago";
      case CONFIRMADO -> "Pedido confirmado, en preparación para el despacho";
      case EN_TRANSPORTE -> "Tu pedido va en camino";
      case ENTREGADO -> "Pedido entregado";
      case CANCELADO -> "Pedido cancelado";
    };
    boolean activo = pedido.getEstado() != EstadoPedido.ENTREGADO
        && pedido.getEstado() != EstadoPedido.CANCELADO;
    if (activo && pedido.getFechaEstimadaLlegada() == null) {
      return mensaje + ". Aún no hay fecha estimada de llegada";
    }
    return mensaje;
  }

  private BigDecimal total(List<DetallePedido> detalles) {
    return detalles.stream()
        .map(d -> d.getPrecioUnitario().multiply(BigDecimal.valueOf(d.getCantidad())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);
  }

  private PedidoResponse construirRespuesta(Pedido pedido, List<DetallePedido> detalles) {
    List<DetallePedidoResponse> lineas = detalles.stream()
        .map(d -> new DetallePedidoResponse(
            d.getProducto().getId(),
            d.getProducto().getNombre(),
            d.getCantidad(),
            d.getPrecioUnitario(),
            d.getPrecioUnitario().multiply(BigDecimal.valueOf(d.getCantidad()))))
        .toList();
    return new PedidoResponse(
        pedido.getId(),
        pedido.getEstado(),
        pedido.getDireccionEntrega(),
        pedido.getFechaCreacion(),
        pedido.getAgricultor().getId(),
        lineas,
        total(detalles));
  }
}